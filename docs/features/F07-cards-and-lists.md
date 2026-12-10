# F07 – Cards and lists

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

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | Keep a data-driven convenience API on `List` (an `items` prop) for easy migration from `TotoList`? | |
| 2 | Is a count badge (as in `tome`'s `Card`) its own primitive (`Badge`)? | Could be small enough to add here. |
