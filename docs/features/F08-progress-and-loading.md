# F08 – Progress and loading

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#31), `toto-design` 0.6.0. Still to check by hand: side-by-side with `tome`, reduced motion, screen reader (section 6).

## 1. Purpose & Scope
Deliver `ProgressBar` and `Loader` in `toto-design`, end-to-end: component, styles from tokens, manifest, site page, `AGENTS.md` entry.

Sources today in `tome`: `ProgressBar` (drawn with d3), `SessionProgressBar`, `TopicProgressBar`, shadcn's `progress`, and `Loading` (`LoadingBar`, an animated bar with a label).

**Out of scope**:
- Domain progress widgets in `tome` (`SegmentedBar`, `WeekPracticesBar`, `WeekPracticesCircle`, `MemLevel`)
- Charts (not in v1)
- Full-screen splash screens

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Component | `ProgressBar` | Shows progress of a known amount (current of max). |
| Component | `Loader` | Shows indeterminate loading, with an optional label. |
| Component | `Notification` | A short, temporary message at the top of the screen (#69). It joins the Feedback family. |
| Manifests | `ProgressBar`, `Loader`, `Notification` | |
| Site pages | ProgressBar, Loader | Generated (F04 pipeline). |

### Interface: `ProgressBar`
**Description:** Takes a current value and a maximum. Sizes `s` and `m` (as `tome` has today). Option to show or hide the number. Animates when the value changes. Accessible as a progress indicator, with its value announced.

### Interface: `Notification`
**Description:** A short, temporary message (title, optional detail, optional icon, one action, a close button), taken from `ape-ui`. Variants `neutral`, `success`, `danger`, `warning`. Declarative: the app renders it and stops in `onClose`. It closes after `duration` (6000 ms by default, `null` for never), pauses while hovered or focused, slides and fades in and out, and calls `onClose` once. With reduced motion there is no animation. It is positioned by the `notification` slot of `AppShell` (F04), which is a polite live region. One at a time. Important information must also be available elsewhere. Out of scope: a `notify()` provider, queues, several actions, swipe to dismiss, other positions, push notifications, history.

### Interface: `Loader`
**Description:** Indeterminate loading indicator with an optional label ("Loading…" by default, as `tome` has), and an option to hide the label. At least a bar form (as `LoadingBar`). Used inside `Button`'s loading state and `List`'s loading state if the forms fit.

## 4. Business Logic
- All values from semantic tokens, including animation durations.
- Progress is clamped between 0 and the maximum.
- Animations respect the user's reduced-motion setting.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | `ProgressBar` in plain HTML and CSS, without d3 | A design system primitive shouldn't pull in a charting library. Avoids a heavy dependency for every app. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | `tome`'s `ProgressBar` (both sizes) and `LoadingBar` can be reproduced. | Side-by-side on the site. |
| 2 | `toto-design` has no dependency on d3. | |
| 3 | With reduced motion enabled, nothing animates. | |

## 7. Decisions on the open questions (implemented, #31)

| # | Question | Notes |
|---|----------|-------|
| 1 | Is a circular / spinner form of `Loader` needed in v1? | `Button`'s loading state may need a small spinner. |
| 2 | Do `SessionProgressBar` and `TopicProgressBar` differ from `ProgressBar` only in styling, or in behavior too? | If only styling, they become `ProgressBar` variants. |
| 3 | Should F08's skeletons share `List`'s shimmer (F07, #29)? | `List`'s loading rows already use a token shimmer (`tds-list-shimmer`, `surface.translucent` → `surface.subtle`). A shared skeleton should reuse or replace it, not add a second one. |

Decisions: (1) `Loader` has a spinner form; (2) `SessionProgressBar` and `TopicProgressBar` stay app code (`TopicProgressBar` migrates to `Row` + `Icon` + `ProgressBar size="s"`); (3) one shared shimmer, in the new `Skeleton`, which `List`'s loading rows now use.

## 8. Other decisions made while building

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Motion tokens: primitives `duration.*`, semantic `motion.fast/medium/spin/pulse/shimmer/loader`, new `duration` token type, Tailwind `duration-*` | No component CSS has a hardcoded duration any more. Timings are unchanged. |
| 2 | `ProgressBar` colors: fill `surface.highlight`, track `surface.card`; heights `spacing.3` (m) and `spacing.1-5` (s) | Closest tokens to `tome`'s lime on cyan. To confirm side by side. |
| 3 | `Loader` spinner hides its label visually by default; the bar shows it | The spinner is often inline or full screen, the bar always had a label. |
