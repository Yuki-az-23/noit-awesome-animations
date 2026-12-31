# Use the demos in a content management system (CMS)

Each demo is one HTML file without dependencies. Thus you can use it in any system. There are two methods.

| Method | Use it when | Limit |
|---|---|---|
| Embed the demo in an `iframe` | You want to try a demo, or the demo is a separate block on the page | Editors cannot change the text. Scroll demos react to the scroll inside the frame, not to the page. |
| Build a native block | The animation is part of your page and editors must change the content | A developer or an agent must adapt the code |

For a live page, use a native block. To get a prompt for it, open the gallery page, select "Use cases and prompt", select your system, and copy the prompt.

## Embed

Copy the HTML file to the public folder of your site, so your page does not depend on a different server.

```html
<iframe src="/animations/drag-rotate-object.html" title="Product box that you can turn"
        loading="lazy" style="width:100%;height:640px;border:0"></iframe>
```

## Which system

These facts are from December 2026.

| System | Type | Embed | Native block |
|---|---|---|---|
| [Payload](https://payloadcms.com/docs/fields/blocks) | Runs inside your Next.js app. MIT license. | A block with an `iframe`, see below | Block config and React component |
| [EmDash](https://docs.emdashcms.com) | TypeScript CMS on Astro. Its goal is to replace WordPress. | Type `/iframe` or `/html` in the editor | Portable Text block and Astro component |
| [Strapi](https://docs.strapi.io) | Separate server with an API | The frontend renders the `iframe` | Component in a dynamic zone |
| [Directus](https://directus.io/docs) | Adds a panel and an API to an SQL database. Its license is not MIT. | The frontend renders the `iframe` | Collection in a Many to Any field |
| [Sanity](https://www.sanity.io/docs) | Editor is open source. Content is in a paid cloud service. | The frontend renders the `iframe` | Object schema in the page builder array |
| [WordPress](https://developer.wordpress.org/block-editor/) | PHP. Still the most used CMS, with about 38% of all websites. | Custom HTML block | Dynamic block with `block.json` |

For a new Next.js site, start with Payload, because the block, the editor and the page are in one project. For a new Astro site, start with EmDash.

## Payload example: embed block

1. Copy the demos that you need to `public/animations/`.
2. Add the block config.

```ts
// src/blocks/Animation/config.ts
import type { Block } from 'payload'

export const AnimationBlock: Block = {
  slug: 'animation',
  interfaceName: 'AnimationBlock',
  fields: [
    {
      name: 'demo',
      type: 'select',
      required: true,
      options: [
        { label: 'Drag to rotate object', value: 'drag-rotate-object' },
        { label: 'CSS scroll timeline', value: 'css-scroll-timeline' },
      ],
    },
    { name: 'title', type: 'text', required: true, admin: { description: 'Screen readers read this text.' } },
    { name: 'height', type: 'number', defaultValue: 640, min: 200, max: 1200 },
  ],
}
```

3. Add the component.

```tsx
// src/blocks/Animation/Component.tsx
type Props = { demo: string; title: string; height?: number | null }

export function AnimationEmbed({ demo, title, height }: Props) {
  return (
    <iframe
      src={`/animations/${demo}.html`}
      title={title}
      loading="lazy"
      style={{ width: '100%', height: height ?? 640, border: 0 }}
    />
  )
}
```

4. Add `AnimationBlock` to the `blocks` field of your pages collection.
5. Render `AnimationEmbed` where your site renders blocks with `blockType === 'animation'`.
6. Run `payload generate:types`.

Payload also has an [MCP plugin](https://payloadcms.com/docs/plugins/mcp). With it, an agent can add content to your site. Together with the MCP server of this library, one agent can select an animation and build the page.
