# F10 – `toto-react` builds on `toto-design`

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
| npm release | `toto-react` next minor version | Ships the change with the compatibility exports. |

### Interface: compatibility exports
**Description:** Each old export keeps its current props and maps them to the `toto-design` component (for example `RoundButton`'s `type` → `Button`'s emphasis variant). The mappings are in the `migration` table of each manifest (see `Button.json`, F05). Car mode is no longer a size: `size="car"` maps to `m`. Using one logs a deprecation hint in development, pointing to the `toto-design` replacement.

**Expected Use Case:** Apps upgrade `toto-react` and keep working. They then switch imports to `toto-design` at their own pace. The compatibility exports are removed in the following major (or minor, pre-1.0) version.

## 4. Business Logic
- `toto-react` no longer requires apps to scan its build output with Tailwind. Its styles come from `toto-design/styles.css` and token-based CSS.
- The compatibility exports look as close as possible to today's components. Differences come only from merged token values.
- `toto-react`'s feature components use only `toto-design` semantic tokens and primitives.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Keep old exports for one version | Apps can upgrade without simultaneous code changes. |
| 2 | Drop Tailwind from `toto-react` | Apps currently add `node_modules/toto-react` to their Tailwind `content`; that coupling goes away. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | An app using `RoundButton`, `MaskedSvgIcon`, `TotoList` and `SideMenu` from `toto-react` upgrades and builds with no code changes. | Test with `tome` locally without committing the upgrade. |
| 2 | Those components look the same as before, apart from merged token values. | Screenshots. |
| 3 | `toto-react`'s source contains no Tailwind classes and no raw color / size values. | Check with F11. |
| 4 | Deprecation hints appear in development for the old exports. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | `toto-design` as a dependency or a peer dependency of `toto-react`? | Peer avoids two copies in an app that installs both. |
| 2 | Does `ToggleableMenuItem` stay in `toto-react` or move into `toto-design` with `SideMenu`? | F09 (#33) added `SideMenuToggle` to `toto-design`. The compatibility `ToggleableMenuItem` / `toggleableItems` map onto it; see the migration tables in the `SideMenu` and `SideMenuToggle` manifests. |
| 3 | When are the compatibility exports removed? | |
