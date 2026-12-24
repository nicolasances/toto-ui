# F06 – Text inputs

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#27), `toto-design` 0.4.0. Still to check by hand: no zoom on a real iPhone, screen reader announcements (section 6).

## 1. Purpose & Scope
Deliver `TextInput`, `TextArea`, `Label` and `SearchInput` (#66) in `toto-design`, end-to-end: component, styles from tokens, manifest, site page, `AGENTS.md` entry.

Sources today: shadcn's `input` and `label` in `tome`'s `components/ui`, `tome`'s `AnswerTextArea` and `TranslationInput`.

**Out of scope**:
- Domain behavior of the `tome` inputs (answer submission, translation, AI verification). Those stay in the app and are built on these primitives.
- Select, checkbox, radio, date pickers (not in v1)
- Form validation logic

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Component | `TextInput` | Single-line text input. |
| Component | `TextArea` | Multi-line input, optionally growing with its content. |
| Component | `Label` | Label for an input, linked to it. |
| Component | `SearchInput` | Compact filled search field with a built-in magnifier, a "/" hint and a "/" shortcut that focuses it (issue #66). |
| Manifests | `TextInput`, `TextArea`, `Label`, `SearchInput` | |
| Site pages | TextInput, TextArea, Label, SearchInput | Generated (F04 pipeline). |

### Interface: `TextInput`
**Description:** Single-line input with three variants (`box`, `underline`, and the compact filled `subtle`, issue #71), placeholder, disabled and invalid states, an optional helper or error message, and optional leading / trailing icon (using `Icon` from F05 when available). Supports the standard input types (text, email, password, number, search). Works controlled and uncontrolled.

### Interface: `TextArea`
**Description:** Same states as `TextInput`. Option to grow with the content up to a maximum height.

### Interface: `SearchInput`
**Description:** A real `<input type="search">`, controlled or not, with `aria-label` (required, there is no visible label), `placeholder` (default "Search"), `shortcut` (default true), `disabled`, `className` (on the outer element) and every other native input prop except `type`; the `ref` goes to the input. Pressing `/` anywhere on the page focuses it without typing the slash, except while typing in an input, textarea, select or contenteditable element, with Ctrl, Cmd or Alt held, while a text is composed, or while a modal is open (`aria-modal="true"` or an open modal `<dialog>`, such as the `SideMenu` overlay). `shortcut={false}` and `disabled` turn off the shortcut and the hint. The hint is a `/` in a small box (`aria-hidden`), shown only while the field is empty and not focused and never on touch devices (CSS: `placeholder-shown`, `hover: hover` and `pointer: fine`); the field announces the shortcut with `aria-keyshortcuts="/"`. Look: `surface.field` fill, `text.on-accent` text, placeholder, icon and hint, no visible border (a transparent one of the same size, `border.highlight` on focus), 16px text, 32px high, `radius.lg` like `SelectButton`, and a faded look when disabled. Suggestions, a clear button, other shortcut keys, a label and more sizes are out of scope.

### Interface: `Label`
**Description:** Text label tied to an input, so clicking it focuses the input and screen readers announce it.

## 4. Business Logic
- All colors, borders, radii, padding and font sizes from semantic tokens.
- Font size is at least 16px on mobile inputs, or iOS Safari zooms the page on focus. If the token scale's input size is smaller, this is called out (see open questions). The one exception is the `subtle` variant of `TextInput` (12px, section 8, decision 12).
- Invalid state is shown with both color and text, never color alone.
- Focus state is always visible.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Native input and textarea elements | Accessibility and mobile keyboards for free. |
| 2 | Error message part of the component, not the app | Consistent placement and styling across apps. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | Inputs styled like `tome`'s current inputs can be reproduced with these components. | |
| 2 | Focusing an input on iOS Safari doesn't zoom the page. | Real device. |
| 3 | Labels are announced by a screen reader. | |
| 4 | Site pages show all states. | |

## 7. Decisions on the open questions (implemented, #27)

| # | Question | Decision |
|---|----------|----------|
| 1 | Input font size vs iOS zoom | Always `fontSize.xl` (16px), at every breakpoint, with no size prop, except the `subtle` variant of `TextInput` (12px, section 8, decision 12). It matches `AnswerTextArea` and `TranslationInput`. Labels and messages use smaller tokens. |
| 2 | Growing `TextArea` in v1 | Yes: both of `tome`'s text areas grow. It grows by default between `rows` (default 1) and `maxRows` (default 6), then scrolls with a hidden scrollbar. `autoGrow={false}` gives a fixed height. |

## 8. Other decisions made while building

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Two variants: `box` (default) and `underline` | The two looks `tome` repeats. Date-digit boxes and `AnswerBox`'s positioned input stay in the app. |
| 2 | `label`, `helperText` and `error` are props of the inputs, wired with `useId` | The label's `for`, `aria-describedby` and `aria-invalid` are always right. `Label` is exported for custom layouts. |
| 3 | Invalid = `error` is set; no `invalid` boolean | One source of truth, and an error always has a message, so it's never color alone. |
| 4 | The error uses `status.error-strong` and `text.error`, both red-950 (`#450a0a`, 5.9:1 on the cyan page) | red-600 is 1.76:1 and red-800 is 3.04:1 on `#00acc1`; neither reaches 4.5:1. The placeholder uses `text.secondary` instead of `text.accent` (issue #39). |
| 5 | Focus wins over the error color (lime border while focused) | Focus is always visible; the error stays in the message. |
| 6 | Issue #46: the value uses `text.default` (7.67:1), the placeholder `text.secondary` (4.97:1); disabled uses `text.disabled`; the invalid border and required asterisk use `status.error-strong` (red-800, 3.04:1, non-text), the error message keeps `text.error` (red-950) | Placeholder looked like a typed value (1.01:1 apart) and errors were not red. Italic placeholder and an error icon to be decided if still unclear in the browser. |
| 6 | `leadingIcon` and a `trailing` slot | Covers icons and a send `Button` (as in `TranslationInput`). In a `TextArea` they align to the bottom edge. |
| 7 | Sizes in rows, not pixels | The height follows the font tokens. The `rows` attribute gives the right height before hydration. |
| 8 | `TextArea` is a client component, exported through a separate `client` entry | Bundling drops module-level `'use client'`. `src/client.ts` is built as its own entry so `dist/client.*` keeps the directive, and the main entry imports the built file. `TextInput` and `Label` stay server-compatible. Future client components go through `src/client.ts` too. |
| 9 | The height rule (`textAreaHeight`) is a pure function | Unit tested; the growth was also checked in headless Chrome (3 → 10 rows, then scroll). |
| 10 | Issue #65: `tone?: 'default' \| 'on-dark'` on `TextInput`, `TextArea` and `Label`. `TextInput` and `TextArea` pass it to `Field`, which passes it to its `Label`. With `on-dark`: label and leading icon `text.accent` (6.3:1 on `surface.accent`), typed text `text.on-accent` (8.5:1), placeholder and helper text `text.on-sidebar-dim` (white 70%, 5.0:1), error message, invalid border and required marker the new `feedback.danger.on-accent` (red-300, 4.7:1). Border, focus (lime, still wins over the error) and disabled do not change. Also at least 7.4:1 (text) on an 82% black overlay. | A `className` on the field never reached the label, text, placeholder or messages, and a color override for the label alone would have left the rest unreadable (known case: "Base branch" in `ape-ui`'s task dialog). The caller says what the field sits on, and the component picks the colors. `text.on-sidebar-dim` is used as is, not renamed: it is the same white 70%, and a second token with the same value would break the one-name-per-role rule of F03. Setting an exact color, detecting the background (also inside a filled `Card`) and `Button` on dark backgrounds are out of scope. |
| 11 | Issue #66: `SearchInput` is a second single-line component next to `TextInput`, not a variant of it. It is a client component, exported through `src/client.ts` (decision 8). The shortcut rules are a pure function (`isSearchShortcut`), unit tested without a DOM; the component adds one `keydown` listener on the document while the shortcut is active. The fill is the new token `surface.field` (F03 decision 20). Its manifest and `TextInput`'s say when to use which: `SearchInput` for a compact search, `TextInput type="search"` when it needs a visible label, helper text or an error. | `TextInput type="search"` is a transparent box with a thick border, with no hint and no shortcut. Without a shared component each app built its own look and its own `/` handler, and could show a hint that did nothing. The hint and the shortcut are one piece of code, so they cannot drift apart. The hint is CSS only, so it follows controlled and uncontrolled use without state. A disabled field fades (opacity) because `text.disabled` (cyan-600) is hard to see on the field fill. Still to check by hand: no zoom on a real iPhone. |
| 12 | Issue #71: `TextInput` has a third variant, `subtle`, for a field that holds a value that is already right most of the time (e.g. "Base branch", prefilled with the default branch). `TextArea` keeps `box` and `underline` only (the type of its `variant` prop is unchanged). Look: `surface.field` fill (like `SearchInput`), a transparent `size.border-thick` border, `radius.lg`, padding `spacing.1` / `spacing.3`, `fontSize.base` (12px) with `lineHeight.tight` (about 27px high), `text.on-accent` value in semibold and placeholder in regular weight, a white 16px leading icon, full width. Focus is a lime border and wins over the error; an error is a red border and replaces the helper text; disabled fades to 50% like `SearchInput`. With `tone="on-dark"` only the label, helper text, error message and invalid border change, as before. The subtle rules come last in `Field.css` and are as specific as the on-dark rules, so they win. Contrast (calculated): white on the fill 5.9:1 for both value and placeholder, in both tones. Invalid border, default tone (`feedback.danger.border`, red-800): 3.6:1 on the cyan page, but only 1.7:1 on the fill. Invalid border, on-dark (`feedback.danger.on-accent`, red-300): 3.2:1 on the fill and 4.7:1 on `surface.accent`. The default tone does not reach 3:1 on the fill (no red does on both the fill and the page), so the error never relies on the border alone: the message replaces the helper text, is red and semibold, and the input has `aria-invalid`. | The name says when to use it, unlike `filled`, which means more emphasis in `Button` and `Card`. 12px text is a deliberate exception to decision 1 in section 7: iOS Safari zooms the page on focus, accepted because the user rarely edits the field; the other variants stay at 16px. Value and placeholder differ by weight, not color, because `text.on-sidebar-dim` only reaches about 3.7:1 on the fill. There is no token for regular weight, so the placeholder uses `font-weight: normal`. No new color token. Out of scope: a `subtle` `TextArea`, a size or width prop, a read-only or click-to-edit mode. |
