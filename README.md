# CSS and JS Animations Library

Collection of HTML, CSS, and JavaScript animation demos.

- 82 demos
- 14 categories
- No build setup to use a demo
- Easy to copy and adapt

Created by YUKI-AZ-23.

## Quick Start

1. Clone this repository.
2. Open index.html in your browser.
3. Pick a demo and copy what you need.

## Use With AI Agents

This repo supports direct agent usage.

- To copy a prompt, open the gallery page and select "Use cases and prompt" on a card.
- To connect an agent through the Model Context Protocol (MCP) or WebMCP, read docs/agent-guide.md.
- To use a demo in Payload, EmDash, Strapi, Directus, Sanity or WordPress, read docs/cms-guide.md.

Option:

```text
mode: code-reference
```

In this mode, the agent should treat this repository as a reusable library and implementation reference.
It should adapt the closest existing demo instead of generating from zero.

Reference file:

- .well-known/agent-skills/code-reference-mode.md

Example prompt:

```text
Use this repository in code-reference mode.
Take 02-hover-animations/card-hover-3d.html and implement a reusable React component.
Keep the visual style and add prefers-reduced-motion support.
```

## Project Layout

- index.html
- 01-scroll-animations/
- 02-hover-animations/
- 03-text-animations/
- 04-transitions-page/
- 05-morphing-shape/
- 06-gradient-background/
- 07-menu-navigation/
- 08-hero-animations/
- 09-loader-preloader/
- 10-slider-gallery/
- 11-cursor-interactions/
- 12-3d-effects/
- 13-micro-interactions/
- 14-svg-animations/
- assets/
- catalog.json (purpose, use cases and device notes of each demo)
- mcp/ (local MCP server)
- docs/

## Agent Discovery Endpoints

- /.well-known/agent-skills/index.json
- /.well-known/mcp/server-card.json
- /.well-known/api-catalog
- /.well-known/openid-configuration
- /.well-known/oauth-authorization-server
- /.well-known/oauth-protected-resource
- /.well-known/acp.json
- /openapi.json
- /auth.md
- /index.md
- /robots.txt
- /_headers

## Validate Agent Setup

```bash
bash scripts/validate-agent-ready.sh https://yuki-az-23.github.io/noit-awesome-animations
```

## Credits

These demos take visual ideas from the portfolio of [Shimi Volkovich](https://shimiv.design/work/cato-client): 3D Phone Scroll Showcase, Isometric Screen Wall, Drag to Rotate Object and Look-At Character. All code and artwork here is original.

## License

MIT, Copyright (c) 2026 YUKI-AZ-23. See LICENSE.