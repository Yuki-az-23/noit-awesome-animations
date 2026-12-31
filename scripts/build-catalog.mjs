#!/usr/bin/env node
// Checks catalog.json against the demo files, then writes the files that repeat its data.
// Usage: node scripts/build-catalog.mjs          write
//        node scripts/build-catalog.mjs --check  fail if a file is out of date
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import '../assets/js/catalog-tools.js';
process.chdir(new URL('..', import.meta.url).pathname);
const check = process.argv.includes('--check'), read = f => readFileSync(f, 'utf8');
const catalog = JSON.parse(read('catalog.json')), list = catalog.animations, errors = [];

const files = readdirSync('.').filter(d => /^\d\d-/.test(d)).flatMap(d => readdirSync(d).filter(f => f.endsWith('.html')).map(f => `${d}/${f}`));
const index = read('index.html'), known = new Set(list.map(a => a.path));
for (const f of files) if (!known.has(f)) errors.push(`${f}: not in catalog.json`);
for (const a of list) {
  if (!files.includes(a.path)) errors.push(`${a.path}: file does not exist`);
  if (!index.includes(`class="card" href="${a.path}"`)) errors.push(`${a.path}: no card in index.html`);
  for (const k of ['title', 'description', 'purpose', 'useCases', 'input', 'mobile']) if (!a[k]?.length) errors.push(`${a.slug}: ${k} is empty`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const categories = [...new Set(list.map(a => a.category))], n = list.length;
const table = categories.map(c => `### ${c}\n\n` + list.filter(a => a.category === c).map(a => `- [${a.title}](${catalog.baseUrl}${a.path}): ${a.purpose}. Use for: ${a.useCases.join(', ').toLowerCase()}. Input: ${a.input}. Phone: ${a.mobile}.`).join('\n')).join('\n\n');
const between = (text, body) => text.replace(/(<!-- catalog:start -->)[\s\S]*?(<!-- catalog:end -->)/, (_, a, b) => `${a}\n${body}\n${b}`);
const count = text => text.replace(/\b\d+(\+?)(?= (?:pure (?:CSS|animation)|Pure Demos|animations ·|demos in))/g, n).replace(/(<span class="num">)\d+(<\/span> Demos)/, `$1${n}$2`).replace(/(- Demos: )\d+\+?/, `$1${n}`);

const site = 'https://noit2.com/';
let sitemap = read('sitemap.xml');
for (const f of files) if (!sitemap.includes(`<loc>${site}${f}</loc>`))
  sitemap = sitemap.replace('</urlset>', `  <url>\n    <loc>${site}${f}</loc>\n    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n</urlset>`);

const output = {
  'assets/js/catalog.js': `// Written by scripts/build-catalog.mjs from catalog.json. Do not edit.\nwindow.ANIMATION_CATALOG = ${JSON.stringify(catalog)};\n`,
  'llms.txt': `# noit-awesome-animations\n\n> ${n} animation demos in plain HTML, CSS and JavaScript. No dependencies. ${catalog.license}.\n\nEach demo is one HTML file. To use a demo, read its source at ${catalog.sourceUrl}<path>, adapt it, and keep the credit line.\n\n- [Catalog as JSON](${catalog.baseUrl}catalog.json): purpose, use cases, input type and phone suitability of each demo\n- [CMS guide](${catalog.sourceUrl}docs/cms-guide.md): Payload, EmDash, Strapi, Directus, Sanity and WordPress\n- [Agent guide](${catalog.sourceUrl}docs/agent-guide.md): local MCP server and WebMCP\n\n## Demos\n\n${table}\n`,
  'index.md': between(count(read('index.md')), table),
  'index.html': count(index),
  'README.md': count(read('README.md')),
  'sitemap.xml': sitemap
};
const stale = Object.entries(output).filter(([f, text]) => !existsSync(f) || read(f) !== text);
if (check && stale.length) { console.error('Out of date. Run node scripts/build-catalog.mjs:\n' + stale.map(([f]) => f).join('\n')); process.exit(1); }
if (!check) stale.forEach(([f, text]) => writeFileSync(f, text));
console.log(`${n} demos, ${categories.length} categories. ${check ? 'All files are up to date.' : `Wrote ${stale.length} files.`}`);
