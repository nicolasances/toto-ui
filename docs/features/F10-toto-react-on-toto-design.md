# F10 – `toto-react` builds on `toto-design`

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#35), `toto-react` 1.0.0. Still to check by hand (section 6): `tome` linked locally, screenshots against today's look, deprecation hints in `next dev` and `next start`, the `ds-site` toto-react page at desktop and phone width.

## 1. Purpose & Scope
Make `toto-react` depend on `toto-design`, so the UI primitives exist in one place and `toto-react`'s remaining components look like the rest of the design system. After this feature, `toto-react` contains only API clients, voice and audio, and feature-level components.

- The UI components moved to `toto-design` (`RoundButton` → `Button`, `MaskedSvgIcon` → `Icon`, `TotoList` → `List`, `SideMenu`) are removed from `toto-react`'s own code.
- For one version, `toto-react` keeps exporting them under their old names, backed by `toto-design`, so apps don't break.
- `toto-react`'s feature components (`ChatDock`, `ChatInput`, `VoiceAgentDock`, `AgentConversationView`, `AudioVisualizer`, `ToggleableMenuItem` if it remains) are restyled with `toto-design` tokens and primitives.

**Out of scope**:
- Moving `toto-react` into the monorepo (F01)
- Changing `toto-react`'s API clients, voice hooks or server routes
- Updating apps to import from `toto-design` directly

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Package dependency | `toto-react` → `toto-design` | `toto-design` is a dependency (or peer dependency, see open questions). |
| Compatibility exports | `RoundButton`, `MaskedSvgIcon`, `TotoList`, `SideMenu` from `toto-react` | Same names and props as today, implemented with `toto-design`. Marked deprecated. |
| npm release | `toto-react` 1.0.0 | Any change to `toto-react` ships as a new major. Ships the change with the compatibility exports. |

### Interface: compatibility exports
**Description:** Each old export keeps its current props and maps them to the `toto-design` component (for example `RoundButton`'s `type` → `Button`'s emphasis variant). The mappings are in the `migration` table of each manifest (see `Button.json`, F05). Car mode is no longer a size: `size="car"` maps to `m`. Using one logs a deprecation hint in development, pointing to the `toto-design` replacement.

**Expected Use Case:** Apps upgrade `toto-react`, install `toto-design`, add the two stylesheet imports (`toto-design/styles.css`, `toto-react/styles.css`) and keep working. They then switch imports to `toto-design` at their own pace. The compatibility exports are removed in `toto-react` 2.0.0.

## 4. Business Logic
- `toto-react` no longer requires apps to scan its build output with Tailwind. Its styles come from `toto-design/styles.css` and token-based CSS.
- The compatibility exports look as close as possible to today's components. Differences come only from merged token values.
- `toto-react`'s feature components use only `toto-design` semantic tokens and primitives.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Keep old exports for one version | Apps can upgrade without simultaneous code changes. |
| 2 | Drop Tailwind from `toto-react` | Apps currently add `node_modules/toto-react` to their Tailwind `content`; that coupling goes away. Component styles are plain CSS next to each component (classes prefixed `.ttr-`), bundled into `dist/styles.css`, exported as `toto-react/styles.css`. |
| 3 | `toto-react` 1.0.0, not a minor | Breaking changes: `toto-design` is a required peer dependency, apps import two stylesheets, looks change where tokens merged colors, `size="car"` maps to `m`. Listed in the README's "Upgrading to 1.0". |
| 4 | `toto-design` is a peer dependency (`>=0.7.0`) | Avoids two copies of `toto-design` in an app that installs both. It is also a dev dependency (workspace) for building and type-checking. |
| 5 | The compatibility exports are removed in 2.0.0 | Their own issue, once apps import from `toto-design` directly. |
| 6 | Client components sit behind `src/client.ts` | Bundling drops `'use client'`; the same solution as `toto-design` (F06). A server component can render a page that imports from `toto-react`. |
| 7 | The compat `MaskedSvgIcon` / `RoundButton` / `TotoList` icons keep Tailwind class strings for `size` and `color` | The classes go on a wrapper that `styles.css` makes see-through (`background-clip: text`) while the `Icon` inside inherits its background color, so the app's own Tailwind still decides size and color. Without a `size` the icon takes the size of its container (24px, not the old 20px). |
| 8 | `ChatInput` keeps its native textarea | Its pill shape, the transcribing text and the audio visualizer sit on the textarea itself, which `TextArea`'s own control box (border, label, trailing slot) does not allow. Auto-grow is kept; the minimum and maximum heights now come from the CSS. |
| 9 | No new tokens | Colors without an exact match use the closest semantic token (for example the bubble is `surface-card`). Durations use `--tds-motion-medium` / `--tds-motion-pulse`, so some transitions are shorter than before. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | An app using `RoundButton`, `MaskedSvgIcon`, `TotoList` and `SideMenu` from `toto-react` upgrades to 1.0.0 and builds with no code changes besides installing `toto-design` and adding the two stylesheet imports. | Test with `tome` locally without committing the upgrade. |
| 2 | Those components look the same as before, apart from merged token values. | Screenshots. |
| 3 | `toto-react`'s source contains no Tailwind classes and no raw color / size values. | Check with F11. |
| 4 | Deprecation hints appear in development for the old exports. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | `toto-design` as a dependency or a peer dependency of `toto-react`? | **Answered:** peer dependency (decision 4). |
| 2 | Does `ToggleableMenuItem` stay in `toto-react` or move into `toto-design` with `SideMenu`? | **Answered:** it is a compatibility export mapped onto `SideMenuToggle`. F09 (#33) added `SideMenuToggle` to `toto-design`. The compatibility `ToggleableMenuItem` / `toggleableItems` map onto it; see the migration tables in the `SideMenu` and `SideMenuToggle` manifests. |
| 3 | When are the compatibility exports removed? | **Answered:** `toto-react` 2.0.0 (decision 5). |

**Issue #46:** the "transcribing…" texts in `ChatInput` and `VoiceAgentDock` use `text.secondary` instead of `text.subtle`, so they are lighter than the content around them. This is a visible change, so it ships as `toto-react` 2.0.0, which needs `toto-design` >= 0.8.0 (new tokens `text.disabled`, `border.focus-inverse`).
