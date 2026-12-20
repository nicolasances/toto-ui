# F09 – Side menu

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#33), `toto-design` 0.7.0. Still to check by hand: side-by-side with `tome`'s sidebar, keyboard use of the overlay on a real device, screen reader (section 9).

## 1. Purpose & Scope
Deliver `SideMenu` in `toto-design`, end-to-end: component, styles from tokens, manifest, site page, `AGENTS.md` entry.

Sources today: `toto-react`'s `SideMenu` (with `ToggleableMenuItem` for on/off settings), and `tome`'s `DesktopSidebar`.

**Out of scope**:
- Bottom tab navigation (not in v1)
- Routing logic. Apps decide what each item does.

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Component | `SideMenu` | Navigation menu, as a permanent sidebar or an overlay. Built from its parts. |
| Components | `SideMenuItem`, `SideMenuToggle`, `SideMenuGroup`, `SideMenuHeader`, `SideMenuSpacer`, `SideMenuFooter` | The parts of a `SideMenu` (composition, not item arrays). |
| Manifests | One per exported part | |
| Site page | SideMenu | Generated (F04 pipeline). |

### Interface: `SideMenu`
**Description:** A menu of items. Each item has an icon (via `Icon`), a label and a click action, and can be marked active. Toggleable items show an on/off state with configurable on/off text, as `toto-react`'s `ToggleableMenuItem` does. On mobile it opens as an overlay panel; on desktop it can be shown permanently at the side (as `tome`'s `DesktopSidebar`).

## 4. Business Logic
- All values from semantic tokens.
- The menu background is its own token, `surface.sidebar` (opaque `cyan-sidebar`, `#0499ae`, tome's `bg-cyan-900/20` over the page blended; see decision 12), not `surface.subtle` (a 20% tint shared by `Card`, `List` and `Skeleton`). A token has one role (#38).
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
| 2 | ~~Do toggleable items stay in the menu, or become a general `Switch` primitive?~~ | They stay in the menu as `SideMenuToggle` (#33). No other app needs a switch yet; a general `Switch` gets its own issue when a settings screen does. |

## 8. Decisions made while building (#33)

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Composition: `<SideMenu>` with `SideMenuItem`, `SideMenuToggle`, `SideMenuGroup`, `SideMenuHeader`, `SideMenuSpacer`, `SideMenuFooter` | Frontend standards prefer composition, and `tome`'s sidebar has parts that don't fit an item array (brand block, spacer, user button). The migration table shows the `map` from `toto-react`'s `items` / `toggleableItems`. |
| 2 | `SideMenuItem` is a link with `href` (rendered with the app's link component through `as`, e.g. `as={Link}`), or a button with `onClick` only | Navigation should keep link behavior (new tab, copy link). `as` keeps `toto-design` free of Next. First use of the pattern F05 postponed for `Button`. |
| 3 | `active` sets `aria-current="page"` plus a filled row and bold text | Announced to screen readers, and not shown by color alone. |
| 4 | `SideMenuToggle` is a `<button role="switch" aria-checked>`; the ON/OFF pill is `aria-hidden` | The switch state is announced once. The "on" pill uses dark text on lime (`toto-react`'s white on lime is too faint). |
| 5 | `variant="overlay"` with `open` / `onClose`, built on the native `<dialog>` with `showModal()`, sliding in from the right | The browser keeps focus inside, makes the page inert, closes on Escape and returns focus to the opener. The app owns `open` and opens it with a `Button` in `AppShell`'s header; there is no built-in fixed menu button. |
| 6 | Issue #46: menu item focus ring uses `border.focus-inverse` (white, 5.36:1 on `surface.sidebar`) | `border.focus` is 2.5:1 on cyan-700, below the 3:1 of WCAG 1.4.11. |
| 6 | Close rule (`sideMenuClose.ts`, unit tested): in an overlay, item clicks close it unless `closeOnClick={false}`; toggle clicks keep it open unless `closeOnClick`; a sidebar never closes | Same defaults as `toto-react`. Passed to the parts through a context set only by the overlay. |
| 7 | `SideMenu`, `SideMenuItem` and `SideMenuToggle` go through the `client` entry; `SideMenuGroup` and the slots are server-safe | Only the parts with state or context need `'use client'`. |
| 8 | New token `color.surface.backdrop` (black at 50%) | The dimmed page behind the overlay, as `toto-react`'s `bg-black/50`. |
| 9 | Items in a `SideMenuGroup` are denser than top-level items; overlay dialogs scroll | Long groups (every component in `ds-site`) stay easy to scan, and every item is reachable on a phone. |
| 10 | `ds-site` uses `SideMenu`: a sidebar on desktop, and a menu `Button` plus the overlay on phones, with the same items; Components is a group opened by an Overview link | First real use of `SideMenu`. Replaces #23's plain links. |
| 11 | A `SideMenuGroup`'s label is a row styled like an item (`tds-side-menu-item`), with an optional icon; it is not clickable | The group reads as part of the menu, aligned with the items around it (634a838). The test checks this markup and the group's accessible name (#53). |
| 12 | Issue #57: the menu looks like tome's. `surface.sidebar` points to the new primitive `color.cyan-sidebar` (`#0499ae`, opaque, no translucent tint, no right border). Inactive item labels, icons, group labels and toggle labels use `font-size.base` (12px), semibold, and the new token `text.on-sidebar-dim` (`white-a70`, a new primitive). The active item is unchanged (`surface.accent` row, full white, bold) apart from the 12px size. The sidebar and the overlay look the same. | The menu was darker and louder than tome's `DesktopSidebar`. |
| 13 | Issue #57, accessibility: **a deliberate exception.** The side menu no longer aims for WCAG AA text contrast (4.5:1). Calculated contrast on `#0499ae`: full white 3.40:1, white at 70% 2.40:1. Active item (white on `cyan.800`) 8.50:1. The white focus ring (`border.focus-on-accent`, decision #46) is 3.40:1 on the new background (was 5.36:1 on cyan-700): it stays white and still meets the 3:1 of WCAG 1.4.11. | Matching tome's look is the goal of F09. Ratios are calculated from the hex values (WCAG relative luminance), not yet measured in the browser. |

## 9. Checked while building, and still to check by hand

Checked in headless Chrome with real key and mouse events: Enter on the menu button opens the overlay with focus on the first item; Tab stays inside the overlay (focus only steps out to the browser's own UI, never to the page); Escape, a backdrop click and an item click close it and focus returns to the menu button; a toggle click keeps it open and flips `aria-checked`; tapping a link in `ds-site`'s phone menu navigates, closes the menu and marks the new page as current; the overlay scrolls to its last item.

Still to check by hand: side-by-side with `tome`'s `DesktopSidebar`; the overlay on a real iPhone (safe areas, slide, reduced motion); a screen reader pass (navigation landmark, current page, switch state).
