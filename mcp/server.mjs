#!/usr/bin/env node
// Local MCP server for the animation catalog. No dependencies. Transport: stdio.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import '../assets/js/catalog-tools.js';

const catalog = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url), 'utf8'));
const T = globalThis.CatalogTools;
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'], MODERN = '2026-07-28';
const serverInfo = { name: 'noit-awesome-animations', version: '1.0.0' };
const instructions = 'Call search_animations first, then get_animation. Read the returned source URL and adapt that code. Keep the credit line.';
const fail = (code, message, data) => Object.assign(new Error(message), { code, data });

function handle({ method, params = {} }) {
  const version = params._meta?.['io.modelcontextprotocol/protocolVersion'];
  if (version && version !== MODERN) throw fail(-32022, 'Unsupported protocol version', { supported: [MODERN, ...LEGACY], requested: version });
  // Revision 2026-07-28 has no handshake and marks each result as complete
  const result = (body, cache) => version ? { ...body, resultType: 'complete', ...(cache && { ttlMs: 3600000, cacheScope: 'public' }), _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } } : body;
  switch (method) {
    case 'initialize': return { protocolVersion: LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0], capabilities: { tools: {} }, serverInfo, instructions };
    case 'server/discover': return result({ supportedVersions: [MODERN, ...LEGACY], capabilities: { tools: {} }, instructions }, true);
    case 'ping': return result({});
    case 'tools/list': return result({ tools: T.tools(catalog).map(t => ({ ...t, annotations: { readOnlyHint: true } })) }, true);
    case 'tools/call': {
      if (!T.tools(catalog).some(t => t.name === params.name)) throw fail(-32602, `Unknown tool: ${params.name}`);
      try {
        const data = T.call(catalog, params.name, params.arguments);
        return result({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }], structuredContent: data });
      } catch (e) { return result({ content: [{ type: 'text', text: e.message }], isError: true }); }
    }
    default: throw fail(-32601, `Method not found: ${method}`);
  }
}
const send = message => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  let request;
  try { request = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }); }
  if (request.id === undefined) return; // Notifications get no reply
  try { send({ id: request.id, result: handle(request) }); }
  catch (e) { send({ id: request.id, error: { code: e.code ?? -32603, message: e.message, data: e.data } }); }
});
