# F06 – Text inputs

## 1. Purpose & Scope
Deliver `TextInput`, `TextArea` and `Label` in `toto-design`, end-to-end: component, styles from tokens, manifest, site page, `AGENTS.md` entry.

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
| Manifests | `TextInput`, `TextArea`, `Label` | |
| Site pages | TextInput, TextArea, Label | Generated (F04 pipeline). |

### Interface: `TextInput`
**Description:** Single-line input with placeholder, disabled and invalid states, an optional helper or error message, and optional leading / trailing icon (using `Icon` from F05 when available). Supports the standard input types (text, email, password, number, search). Works controlled and uncontrolled.

### Interface: `TextArea`
**Description:** Same states as `TextInput`. Option to grow with the content up to a maximum height.

### Interface: `Label`
**Description:** Text label tied to an input, so clicking it focuses the input and screen readers announce it.

## 4. Business Logic
- All colors, borders, radii, padding and font sizes from semantic tokens.
- Font size is at least 16px on mobile inputs, or iOS Safari zooms the page on focus. If the token scale's input size is smaller, this is called out (see open questions).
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

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | `tome`'s base font size is 12px. Do inputs use a larger token to avoid iOS zoom? | |
| 2 | Is a `TextArea` that grows with its content needed in v1? | Check how `AnswerTextArea` behaves. |
