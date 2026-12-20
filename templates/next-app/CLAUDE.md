# CLAUDE.md

A Toto web app: Next.js (App Router), React, Tailwind, built on the Toto design system.

## UI

UI must use toto-design. Read `node_modules/toto-design/AGENTS.md` before building or changing UI.

- Use toto-design components before writing your own. Check the component index in `AGENTS.md` and the manifest of each component you use (`node_modules/toto-design/manifests/`).
- Style only with toto-design tokens: the `--tds-*` CSS variables or the Tailwind classes of the toto-design preset. Never write a raw color, size or spacing value.
- For API clients, voice and audio, and chat components, use toto-react (`node_modules/toto-react`) before writing your own.

## Structure

| Where | What |
|---|---|
| `app/` | The pages (Next App Router). `layout.tsx` wraps every page in the frame. |
| `components/frame/` | The frame: `AppShell` with the side menu (sidebar on wide screens, header and overlay on phones). |
| `nav/appNav.ts` | The items of the side menu. Each item's label is also the page title in the header on phones. |
| `config/app.ts` | App name, short name, description, version. |
| `config/theme.ts` | Token values for the few places that cannot use CSS variables (manifest, theme color). |
| `test/` | Mocha tests, mirroring the folders above. |

## How to

- **Add a screen:** create `app/<name>/page.tsx`. Start it with `<Screen>`, and lay it out with `Section`, `Stack` and `Row`. Do not add another `AppShell`: the layout already has one.
- **Add it to the menu:** add an item to `APP_NAV` in `nav/appNav.ts`, with an icon under `public/icons/`.

## Commands

- `npm run dev`: run locally on port 3000
- `npm run build`, `npm run typecheck`, `npm test`
