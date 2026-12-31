// Gallery page: details dialog, prompt copy and WebMCP tools for browser agents.
(() => {
  const catalog = window.ANIMATION_CATALOG, T = window.CatalogTools, $ = id => document.getElementById(id), dialog = $('details');
  let current;
  const refreshPrompt = () => { $('d-prompt').value = T.prompt(catalog, current, $('d-stack').value); $('d-status').textContent = ''; };
  function openDetails(slug, stack) {
    const a = T.details(catalog, slug, stack); current = slug;
    $('d-title').textContent = a.title; $('d-purpose').textContent = a.purpose + '.';
    $('d-uses').replaceChildren(...a.useCases.map(u => Object.assign(document.createElement('li'), { textContent: u })));
    $('d-devices').replaceChildren(...[['Phone', a.devices.mobile], ['PC', a.devices.pc], ['Mac', a.devices.mac]].flatMap(([n, d]) => [
      Object.assign(document.createElement('dt'), { textContent: `${n}: ${d.fit}` }), Object.assign(document.createElement('dd'), { textContent: d.note })]));
    $('d-open').href = a.path; if (stack) $('d-stack').value = stack; refreshPrompt();
    if (!dialog.open) dialog.showModal();
  }
  $('d-stack').append(...Object.entries(T.STACKS).map(([v, [n]]) => new Option(n, v)));
  $('d-stack').onchange = refreshPrompt;
  $('d-close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  $('d-copy').onclick = async () => {
    try { await navigator.clipboard.writeText($('d-prompt').value); $('d-status').textContent = 'Prompt copied.'; }
    catch { $('d-prompt').select(); $('d-status').textContent = 'Press Ctrl+C or Command+C to copy.'; }
  };
  for (const a of catalog.animations) {
    const card = document.querySelector(`.card[href="${a.path}"]`), wrap = document.createElement('div'), button = document.createElement('button');
    card.dataset.tags += ` ${a.purpose} ${a.useCases.join(' ')}`.toLowerCase();
    wrap.className = 'card-wrap'; button.className = 'card-more'; button.type = 'button'; button.textContent = 'Use cases and prompt';
    button.setAttribute('aria-label', `Use cases and prompt: ${a.title}`); button.onclick = () => openDetails(a.slug);
    card.replaceWith(wrap); wrap.append(card, button);
  }

  // WebMCP: experimental in Chrome and Edge. Other browsers skip this part.
  const context = document.modelContext;
  if (!context?.registerTool) return;
  const register = tool => Promise.resolve(context.registerTool(tool)).catch(e => console.warn('WebMCP tool not registered:', tool.name, e.message));
  T.tools(catalog).forEach(t => register({ ...t, annotations: { readOnlyHint: true }, execute: async args => T.call(catalog, t.name, args) }));
  register({ name: 'show_animation', description: 'Open the details dialog of one animation on this page, so the user sees the use cases and the prompt.',
    inputSchema: T.tools(catalog)[1].inputSchema, execute: async ({ slug, stack }) => { openDetails(slug, stack); return `The details of ${slug} are open.`; } });
})();
