# Agent guide

An agent can read the full catalog in four ways. All of them use the same data: `catalog.json`.

| Way | Best for | Setup |
|---|---|---|
| Prompt copy | Any chat or code agent | None. Open the gallery page and copy the prompt. |
| `catalog.json` or `llms.txt` | Agents that can open a URL | None |
| Local MCP server | Claude Code, Cursor and other Model Context Protocol (MCP) clients | Clone the repository. Node.js 20 or later. |
| WebMCP | An agent inside the browser | A browser with WebMCP, see below |

## Local MCP server

Claude Code finds the server in `.mcp.json` when you open this repository. For a different project, add it with the full path:

```bash
claude mcp add noit-awesome-animations -- node /path/to/noit-awesome-animations/mcp/server.mjs
```

The server has two tools. Both only read data.

- `search_animations`: find demos by purpose, effect, category or phone suitability.
- `get_animation`: get the use cases, the device notes, the source URL and a prompt for your system.

The systems are `html`, `react`, `payload`, `emdash`, `strapi`, `directus`, `sanity` and `wordpress`.

## WebMCP

WebMCP lets a web page give tools to an agent in the browser. The agent calls a tool instead of reading the screen. The gallery page has the two tools above and `show_animation`, which opens the details dialog for the user.

WebMCP is experimental. In December 2026:

- Chrome (from version 149) and Edge (from version 150) have it as an origin trial. An origin trial is a public test that each website must join.
- Firefox and Safari do not have it. In these browsers the page works as usual without the tools.

To test it on your computer, open `chrome://flags/#enable-webmcp-testing`, set it to Enabled, and start Chrome again.

To turn it on for all Chrome visitors, the owner of the website must [register the site](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) and add the token to `index.html`:

```html
<meta http-equiv="origin-trial" content="YOUR_TOKEN">
```

## Phone suitability

| Value | Meaning |
|---|---|
| `full` | Works fully with touch |
| `adapted` | Works, but check the layout or add a touch action |
| `limited` | Made for a cursor or a wide screen. Show a static version or a tap version on a phone. |

The values come from a check of each demo in Chromium at 390 px width and from its code. We did not test on real phones, in Safari or in Firefox.

## Add a demo

1. Add the HTML file to a category folder.
2. Add a card to `index.html`.
3. Add an entry to `catalog.json`.
4. Run `node scripts/build-catalog.mjs`. It checks the entries and updates the catalog script, `llms.txt`, `index.md`, `sitemap.xml` and the demo counts.
