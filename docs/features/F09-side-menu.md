# F09 – Side menu

## 1. Purpose & Scope
Deliver `SideMenu` in `toto-design`, end-to-end: component, styles from tokens, manifest, site page, `AGENTS.md` entry.

Sources today: `toto-react`'s `SideMenu` (with `ToggleableMenuItem` for on/off settings), and `tome`'s `DesktopSidebar`.

**Out of scope**:
- Bottom tab navigation (not in v1)
- Routing logic. Apps decide what each item does.

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Component | `SideMenu` | Navigation menu with regular and toggleable items. |
| Manifest | `SideMenu` | |
| Site page | SideMenu | Generated (F04 pipeline). |

### Interface: `SideMenu`
**Description:** A menu of items. Each item has an icon (via `Icon`), a label and a click action, and can be marked active. Toggleable items show an on/off state with configurable on/off text, as `toto-react`'s `ToggleableMenuItem` does. On mobile it opens as an overlay panel; on desktop it can be shown permanently at the side (as `tome`'s `DesktopSidebar`).

## 4. Business Logic
- All values from semantic tokens.
- The active item is visually distinct and announced to screen readers.
- When open as an overlay, it can be closed with the Escape key and by clicking outside, and focus is kept inside it while open.
- The manifest documents the mapping from `toto-react`'s `SideMenu` props.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | One component for mobile overlay and desktop sidebar | Same items and behavior; only the presentation differs by breakpoint. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | Menus built with `toto-react`'s `SideMenu`, including toggleable items, can be reproduced. | |
| 2 | `tome`'s desktop sidebar layout can be reproduced. | |
| 3 | Overlay menu is fully usable with the keyboard. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | ~~Does `AppShell` (F04) provide a slot for the side menu, or does the app place it?~~ | Answered in F04: `AppShell` has a `sidebar` slot (full-height column from `lg` up). F09 provides the content. `ds-site`'s sidebar uses plain links (#23); F09 switches it to `SideMenu`. |
| 2 | Do toggleable items stay in the menu, or become a general `Switch` primitive? | |
