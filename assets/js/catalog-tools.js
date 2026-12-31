// Shared catalog logic. The gallery page, WebMCP and mcp/server.mjs all use this file.
globalThis.CatalogTools = (() => {
  const MOBILE = {
    full: 'Works fully with touch.',
    adapted: 'Works on a phone, but check the layout and add a touch action where the demo uses a cursor.',
    limited: 'Made for a cursor or a wide screen. On a phone, show a static version or a tap version.'
  };
  const PC = {
    scroll: 'Mouse wheel, trackpad and keyboard scroll.', hover: 'Mouse or trackpad. Show the same state on keyboard focus.',
    cursor: 'Mouse or trackpad.', click: 'Mouse, trackpad or keyboard.', drag: 'Drag with a mouse or trackpad.', auto: 'Starts without input.'
  };
  const STACKS = {
    html: ['HTML, CSS and JavaScript', 'Return one self-contained section with no dependencies.'],
    react: ['React or Next.js', 'Create a client component. Start the effect in useEffect and remove every listener, observer and animation frame on unmount.'],
    payload: ['Payload CMS', 'Create a Payload Block config with editable text and media fields, a React client component that renders the block, and the entry in the page\'s blocks field. Then regenerate the Payload types and import map.'],
    emdash: ['EmDash (Astro)', 'Create an Astro component. If editors must insert it, declare a Portable Text block in a native plugin and export the component in blockComponents.'],
    strapi: ['Strapi', 'Create a Strapi component with editable fields for a dynamic zone, and a frontend component that renders it.'],
    directus: ['Directus', 'Create a collection for the block, use it in a Many to Any (M2A) field, and add a frontend component that renders it.'],
    sanity: ['Sanity', 'Create an object schema with defineType for the page builder array, and a frontend component that renders it.'],
    wordpress: ['WordPress', 'Create a dynamic block with block.json, a render.php file and a view script. Load the script only on pages that use the block.']
  };
  const input = (value, allowed, name) => {
    if (value !== undefined && !allowed.includes(value)) throw new Error(`Unknown ${name} "${value}". Use one of: ${allowed.join(', ')}.`);
  };
  const find = (catalog, slug) => {
    const a = catalog.animations.find(x => x.slug === slug);
    if (!a) throw new Error(`Unknown slug "${slug}". Call search_animations to get valid slugs.`);
    return a;
  };
  const devices = a => ({
    mobile: { fit: a.mobile, note: MOBILE[a.mobile] },
    pc: { fit: 'full', note: PC[a.input] },
    mac: { fit: 'full', note: PC[a.input] + (a.input === 'scroll' ? ' Test in Safari, because trackpad scroll continues after the finger stops.' : ' Test in Safari.') }
  });
  function search(catalog, { query = '', mobile, category, limit = 10 } = {}) {
    input(mobile, Object.keys(MOBILE), 'mobile fit');
    const words = String(query).toLowerCase().split(/\s+/).filter(Boolean);
    return catalog.animations
      .filter(a => (!mobile || a.mobile === mobile) && (!category || a.category.toLowerCase() === String(category).toLowerCase()))
      .map(a => {
        const strong = `${a.title} ${a.tags.join(' ')}`.toLowerCase(), all = `${strong} ${a.description} ${a.purpose} ${a.useCases.join(' ')} ${a.category}`.toLowerCase();
        return [words.reduce((n, w) => n + (strong.includes(w) ? 2 : all.includes(w) ? 1 : 0), 0), a];
      })
      .filter(([score]) => !words.length || score)
      .sort((x, y) => y[0] - x[0])
      .slice(0, Math.max(1, Math.min(100, Number(limit) || 10)))
      .map(([, a]) => ({ slug: a.slug, title: a.title, category: a.category, purpose: a.purpose, useCases: a.useCases, input: a.input, mobile: a.mobile }));
  }
  function prompt(catalog, slug, stack = 'html') {
    input(stack, Object.keys(STACKS), 'stack');
    const a = find(catalog, slug), [name, rule] = STACKS[stack];
    return `Add the "${a.title}" animation to my ${name} project.

Reference demo: ${catalog.baseUrl}${a.path}
Source code: ${catalog.sourceUrl}${a.path}
What it does: ${a.description}.
Purpose: ${a.purpose}. Good for: ${a.useCases.join(', ').toLowerCase()}.

1. Read the source code first. Adapt it. Do not write the effect again from zero.
2. ${rule}
3. Use my content, colours and fonts. Do not keep the sample text.
4. Phone: ${MOBILE[a.mobile]}
5. PC and Mac: ${PC[a.input]}
6. Support prefers-reduced-motion and keyboard focus.
7. Keep this credit in a code comment: "Based on ${a.title}, noit-awesome-animations, MIT, (c) 2026 YUKI-AZ-23".
8. Test at 390 px and 1280 px width. Tell me what you tested.`;
  }
  const details = (catalog, slug, stack) => {
    const a = find(catalog, slug);
    return { ...a, devices: devices(a), demoUrl: catalog.baseUrl + a.path, sourceUrl: catalog.sourceUrl + a.path, license: catalog.license, prompt: prompt(catalog, slug, stack) };
  };
  const slug = { type: 'string', description: 'Animation slug from search_animations' };
  const stack = { type: 'string', enum: Object.keys(STACKS), description: 'Target system for the prompt. Default: html' };
  const TOOLS = [
    { name: 'search_animations', description: 'Search the animation catalog by purpose, effect or use case. Returns slugs with purpose, use cases and phone suitability. Use an empty query to list all.',
      inputSchema: { type: 'object', properties: { query: { type: 'string' }, mobile: { type: 'string', enum: Object.keys(MOBILE), description: 'Only this level of phone suitability' }, category: { type: 'string', enum: [] }, limit: { type: 'integer', minimum: 1, maximum: 100 } } } },
    { name: 'get_animation', description: 'Get one animation: purpose, use cases, phone, PC and Mac notes, demo URL, source URL and a ready prompt for the target system.',
      inputSchema: { type: 'object', properties: { slug, stack }, required: ['slug'] } }
  ];
  const tools = catalog => { TOOLS[0].inputSchema.properties.category.enum = [...new Set(catalog.animations.map(a => a.category))]; return TOOLS; };
  const call = (catalog, name, args = {}) => {
    if (name === 'search_animations') return { results: search(catalog, args) };
    if (name === 'get_animation') return details(catalog, args.slug, args.stack);
    throw new Error(`Unknown tool "${name}".`);
  };
  return { STACKS, devices, search, prompt, details, tools, call };
})();
