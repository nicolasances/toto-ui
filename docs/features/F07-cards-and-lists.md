# F07 – Cards and lists

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#29), `toto-design` 0.5.0. Still to check by hand: side-by-side with `tome`, screen reader (section 6).

## 1. Purpose & Scope
Deliver `Card`, `List` and `ListItem` in `toto-design`, end-to-end: component, styles from tokens, manifest, site page, `AGENTS.md` entry. These are the containers most screens are built from.

Sources today: `tome`'s `Card` and shadcn's `card`, `toto-react`'s `TotoList`.

**Out of scope**:
- `tome`'s domain cards (`PowerCard`, `ScoreCard`, `TopicTitleCard`, `SingleValueCard`…). They stay in the app and are rebuilt on `Card`. A generic "stat card" may come later once a second app needs one.
- Data loading and pagination

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Component | `Card` | Surface that groups content. |
| Component | `List` | Vertical list of items, with loading and empty states. |
| Component | `ListItem` | One row: icon or avatar, title, subtitle, trailing content, optional click. |
| Manifests | `Card`, `List`, `ListItem` | |
| Site pages | Card, List | Generated (F04 pipeline). |

### Interface: `Card`
**Description:** A surface with padding, radius, border and shadow from tokens. Variants for at least: outlined (as `tome`'s `Card`, transparent with a border) and filled (using the card background token). Optional header area (title, leading icon, trailing content such as a count badge). Clickable variant with hover / pressed feedback.

### Interface: `List` and `ListItem`
**Description:** `List` renders `ListItem`s with consistent spacing and dividers, and has a loading state and an empty state. `ListItem` covers what `TotoList` items have today: an icon (via `Icon`), a title, an optional subtitle and a click action, plus optional trailing content. Items are composed as children, not only passed as data, so apps can put custom content in a row.

## 4. Business Logic
- All values from semantic tokens.
- A clickable `Card` or `ListItem` is keyboard-accessible.
- `List` shows the loading state instead of items while loading, and the empty state when there are no items.
- The manifest for `List` documents the mapping from `TotoList`'s data props.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Composition (children) instead of only an `items` array | `TotoList`'s data-only API can't hold custom rows; composition covers both. |
| 2 | Domain cards stay in apps | Only generic surfaces belong in the design system. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | `tome`'s `Card` and the lists rendered with `TotoList` can be reproduced. | Side-by-side on the site. |
| 2 | List loading and empty states are shown on the site. | |
| 3 | Clickable cards and items work with the keyboard. | |

## 7. Decisions on the open questions (implemented, #29)

Based on a usage count in `tome`: its own `Card` and shadcn's `card` have 0 uses, `TotoList` has 1, and every card is hand-built (most often `bg-cyan-700/20 border-cyan-500/30 rounded-xl p-4`).

| # | Question | Decision |
|---|----------|----------|
| 1 | `items` prop on `List` | No: composition only (`items.map` in the app). One data-to-children mapping isn't worth a second API; F10's `TotoList` compatibility export does the mapping. The manifests show it. |
| 2 | `Badge` primitive | Not in F07: nothing in use needs one. `CardHeader` and `ListItem` have a `trailing` slot that can hold one later. |

## 8. Other decisions made while building

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | `Card` variants `subtle` (default, `surface.subtle` + `border.subtle`), `filled` (`surface.translucent`, light text), `outlined` (`border.light`) | The three styles `tome` repeats. `filled` has light text, as in `tome`: dark text on its fill was unreadable. |
| 2 | One radius (`radius.xl`) and padding `'4' \| '6'` | Cards line up across screens. No shadow: no current card uses one. |
| 3 | `CardHeader` is its own component; the title is a heading (`as`, default `h2`) | Composition, per the frontend standards. Headings help screen-reader navigation. |
| 4 | A clickable `Card` is a `<button>`; a clickable `ListItem` is a `<button>` inside the `li` | Enter, Space and focus for free (checked in Chrome with real key events). The list keeps its semantics. Trade-off: a heading inside a clickable card isn't announced as a heading, which the manifest notes. Server components can't read context, so there is no fallback to a `span`. |
| 5 | Feedback is CSS only (hover background, `scale(0.98)`, `border.focus` ring) | No hooks: server-compatible. |
| 6 | `List` loading shows 3 skeleton rows with `aria-busy` and `loadingLabel` (default `'Loading'`); `empty` has no default | Skeletons, not spinners. The empty text depends on the app's language. The shimmer uses `surface.translucent` and `surface.subtle`, so no new tokens. |
| 7 | Dividers use `border.medium` | `border.subtle` was nearly invisible on the cyan page. |
| 8 | `ListItem` `icon` gets `TotoList`'s round frame; `leading` has none | `TotoList` rows reproduce as they are; avatars aren't framed. |
| 9 | New token `size.border-thin` (1px) | Card and row borders are 1px, as in `tome`. |
| 10 | Issue #59 (Card style 2): `Card` gets `variant="raised"`, filled with `color.surface.raised`. When clickable, its hover is `color.state.hover` | `raised` controls the surface, not the layout. The dark hover fill of `subtle` and `outlined` would make its dark text hard to read. |
| 11 | `CardHeader` gets `band` (tinted with `color.surface.band`, stretched over the card's padding with negative margins from `--tds-card-padding`, top corners follow the card's radius) and `subtitle` (same line, regular weight, secondary color, outside the heading; the component draws the `·` and hides it from screen readers; the title is cut before the subtitle; on a `filled` card it uses `text.on-accent`) | The band works with every variant and both paddings. The card sets `--tds-card-padding` so the header does not need to know it. |
| 12 | `ListItem` gets `wrap` (default `false`: any number of lines, title stays semibold) and `leading` has a minimum width of `spacing.10` (40px) on all rows that have it | Titles line up after `#8`, `#9`. The new minimum width is the only visible change to existing lists. |
| 13 | `List` has no new props. A `raised` card sets `--tds-list-divider-color` (`color.border.faint`) and `--tds-list-bleed` (`spacing.2-5`); dividers and the hover background of rows reach that far beyond the text on each side. Lists elsewhere keep `color.border.strong` (decision 7) | The card decides how its lists look, through CSS variables, so `List` does not need to know about cards. The 10px bleed is an approximation of the mockup's 11px (2x screenshot). |
| 14 | No `ListCard` or `Panel` component yet | Composition is enough for now. A thin wrapper can come later if the pattern keeps recurring. |
