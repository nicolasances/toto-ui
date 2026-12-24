# F04 – App shell, layout primitives and the component docs pipeline

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#21). The manual checks in section 7 (comparison with `tome`, real iPhone as PWA) are still to be done.

## 1. Purpose & Scope
Deliver the first `toto-design` components, **`AppShell`** and the layout primitives, end-to-end. Because they're the first components, this feature also builds the pipeline every later component flows through:

- the component manifest format
- the Components and Component pages on the docs site, generated from manifests
- `AGENTS.md`, generated from the manifests and shipped in the package

`AppShell` comes first because it matters most: it's what makes every Toto app look like part of the same family from the first screen, and it gives agents one obvious starting point for page structure. See [components](../05-components.md).

**Out of scope**:
- Primitives like buttons, inputs, cards (F05–F09)
- Navigation content inside the shell (side menu is F09)
- The agent workflow skill (F12). This feature produces the facts agents read, not the workflow.
- Drift page (F11)

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Component | `AppShell` | Full-height PWA frame with header, scrollable content, footer and notification slots. |
| Component | `Stack`, `Row` | Vertical / horizontal layout with gap from the spacing scale. |
| Component | `Screen`, `Section` | Content width and padding that respond to breakpoints. |
| Manifest format | `manifests/<Component>.json` | Schema for component manifests, validated at build time. |
| Manifests | `AppShell`, `Stack`, `Row`, `Screen`, `Section` | One per component. |
| Package file | `AGENTS.md` | Generated: rules + component index. Shipped in the npm package. |
| Site pages | Components, Component (one per component), Layout | Generated from the manifests. |

### Interface: `AppShell`
**Description:** The outer frame of a Toto PWA screen:
- **Header slot** at the top, fixed height from a token (`tome` uses 56px).
- **Content area** that fills the remaining height and scrolls on its own, with hidden scrollbars.
- **Footer slot** at the bottom, fixed height from a token (`tome` uses 82px), optional. When present, a gradient fade sits above it so content scrolls under it (as `tome`'s `BottomFade` does).
- **Safe-area insets** respected on all sides (notch, home indicator) when the app runs installed as a PWA.
- On wide screens, content width is limited (as `tome` does at `xl` and `2xl`), centered.

**Expected Use Case:** Every screen of every Toto app starts from `AppShell`. An agent building a new screen uses it without being told.

### Interface: `Stack`, `Row`
**Description:** Lay children out vertically / horizontally with a gap from the spacing scale. Options for alignment, justification and wrapping. Gap only accepts spacing tokens.

### Interface: `Screen`, `Section`
**Description:** `Screen` sets the page padding and max content width per breakpoint. `Section` groups content with a consistent vertical rhythm and an optional title.

### Interface: manifest format
**Description:** Each manifest contains: name, one-line purpose, when to use, when not to use (pointing to the alternative), props (name, type, required, default, description), variants, do's and don'ts, and examples (each with a title and source code). The build fails if a manifest is missing a required field, or if a component exported by `toto-design` has no manifest.

### Interface: `AGENTS.md`
**Description:** Generated from the manifests plus a fixed rules section:
- use semantic tokens only (CSS variables or preset classes), never raw values
- check for an existing component before writing a new one
- start every screen from `AppShell`
- where to find the manifests and tokens inside the package

Followed by an index: each component's name, purpose and manifest path.

### Interface: docs site pages
- **Components:** list of all components with their purpose, grouped by family.
- **Component:** live rendered examples, props table, variants, do's and don'ts, and the example code. One page per manifest.
- **Layout:** `AppShell` shown in phone-sized and desktop-sized frames, with the layout primitives.

## 4. Business Logic
- Components use only semantic tokens, through `--tds-*` variables. No hardcoded values in component CSS.
- Component class names are prefixed `.tds-`.
- Styles ship inside `toto-design/styles.css`. Apps import one file.
- No Tailwind inside the library.
- Components work in React Server Components where they have no interactivity. Interactive parts are client components.
- Manifest examples are real code: the site renders them, so an example that doesn't compile breaks the build.
- `AGENTS.md` and the site pages are generated. Never edited by hand.
- Header and footer heights, safe-area handling and max widths come from tokens. If F03 didn't create them, this feature adds them to the tokens JSON.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Build the docs pipeline with the first real components | Avoids a pipeline-only feature with nothing to show, and proves the format on real content. |
| 2 | Manifests are the single source for site pages and `AGENTS.md` | People and agents see the same thing. |
| 3 | Build fails on missing or invalid manifests | Keeps the docs complete without relying on discipline. |
| 4 | `AppShell` slot heights from tokens | Same frame in every app; changeable in one place. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | A screen built with `AppShell` in `ds-site` matches `tome`'s frame: header height, footer height, bottom fade, content scrolling under the footer. | Compare side by side. |
| 2 | On an iPhone with a notch, installed as a PWA, nothing is hidden behind the notch or home indicator. | Test on a real device. |
| 3 | Every layout component has a manifest, a site page with live examples, and an entry in `AGENTS.md`. | |
| 4 | Removing a required field from a manifest fails the build. | |
| 5 | Component CSS contains no raw color, size or spacing values. | Checked by reading, and by F11 once it exists. |
| 6 | The published package contains `AGENTS.md` and the manifests. | |

## 7. Decisions on the open questions (implemented, #21)

| # | Question | Decision |
|---|----------|----------|
| 1 | Manifest format | JSON in `manifests/<Component>.json`, validated against a JSON Schema at build time, with real `.tsx` examples in `examples/` that `tsc` checks and `ds-site` renders live. |
| 2 | Sidebar in `AppShell`? | Yes, like `tome`: from `lg` up the `sidebar` slot is a full-height left column and the header is hidden. Below `lg` the header shows. Sidebar content stays in F09. |
| 3 | Deployment of `ds-site` | Out of scope here. `ds-site` builds and runs locally; `npm run build` is the gate. Decided later (#61): it is deployed to Cloud Run and GKE, see [docs site, Hosting](../06-docs-site.md). |
| 4 | Fade color | The shell paints its background through `--tds-app-shell-bg` (default: `surface.page`) and the fade goes from transparent to that variable. |

Other decisions: safe areas use `env(safe-area-inset-*)` and apps must set `viewport-fit=cover`; `AGENTS.md` is generated into the package by the build and not committed; media queries in component CSS are written as `token(breakpoint.lg)` and resolved by the build; `Screen` is 80vw at `xl` and 60vw at `2xl`.

Still to verify by hand before merge: side-by-side comparison with `tome`, and a real iPhone with a notch running the site as a PWA.

## 8. `ds-site` built on `AppShell` (#23)

The site itself now uses the components it documents.

| # | Decision | Notes |
|---|----------|-------|
| 1 | Two route groups in `apps/ds-site/app` | `(site)` pages get the frame from `(site)/layout.tsx`. `(bare)` holds the `AppShell` frames shown in the Layout page's iframes and the token test page, which must not be framed. |
| 2 | Site frame = `AppShell` with `sidebar` and `header`, no footer | Background `surface.page`. Sidebar from `lg` up, header below. |
| 3 | Navigation built from the manifests | `lib/siteNav.ts` (unit tested): the site name is the link home, then Tokens, Layout, Components; the sidebar also lists every component. Plain links until F09's `SideMenu`; since #33 the sidebar is a `SideMenu` and phones get a menu button opening it as an overlay. |
| 4 | Pages use `Screen` + `Stack`, blocks use `Panel` | `Panel` is a `Section` on `surface-light`: dark text on the light panel, white page titles on cyan. Only semantic token classes, no Tailwind defaults. |
| 5 | Live example box height | `calc(var(--tds-spacing-16) * 6)` in `globals.css`. The preset replaces Tailwind's spacing scale, so `h-96` generated nothing. |
| 6 | `AppShell` sidebar rules use child combinators (0.2.4) | With descendant selectors, a shell with a sidebar hid the header of an `AppShell` nested in it. |
