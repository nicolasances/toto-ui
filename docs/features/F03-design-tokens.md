# F03 – Design tokens

## 1. Purpose & Scope
Turn the inventory from F02 into the approved design tokens of `toto-design`, and ship them in every form the consumers need:

- for apps: `--tds-*` CSS variables in `toto-design/styles.css`, and a Tailwind preset
- for agents: the tokens JSON inside the npm package
- for people: a Tokens page on the docs site

This covers steps 2 and 3 of the hybrid extraction (agent proposal, user approval) for tokens. See [tokens](../03-tokens.md) and [extraction and audit](../04-extraction-audit.md).

**Out of scope**:
- Components (F04 onwards)
- Theme layer, dark mode (not in v1)
- Chart / data visualization palettes (not in v1)
- Drift detection against the tokens (F11)

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Claude Code skill | token proposal skill (working name `propose-tokens`) | Reads `inventory.json`, writes a token proposal for the user to review. |
| Proposal file | `tokens-proposal.md` | The proposal: primitives, semantic mapping, scales, rationale, values dropped or merged. |
| Source files | `packages/toto-design/tokens/*.json` | Approved tokens in DTCG format. The only hand-maintained source. |
| Package export | `toto-design/styles.css` | `--tds-*` CSS custom properties on `:root`, plus the base font setup. |
| Package export | `toto-design/tailwind-preset` | Tailwind preset that maps utilities to the `--tds-*` variables. |
| Package files | `tokens/*.json` in the published package | For agents (F12) and the audit (F11). |
| Site page | Tokens | Swatches and scales, generated from the tokens JSON. |

### Interface: token proposal skill
**Description:** Reads the inventory and proposes: the primitive palette (from the color clusters), the semantic roles and their mapping to primitives, the font-size, spacing, radius and shadow scales, and the font family. For every proposed token it lists the inventory values it replaces, with usage counts. For every inventory value it doesn't keep, it says why (merged into X, used once, broken).

**Expected Use Case:** The maintainer runs it once after the first audit of `tome`, edits the proposal, and accepts it. Accepting writes `tokens/*.json`.

### Interface: Tokens page
**Description:** Shows every semantic color with its primitive and value, the primitive palette, the type scale rendered in the actual font, the spacing, radius and shadow scales, and the token name to use in CSS and in Tailwind for each.

## 4. Business Logic
- Two layers only: primitives and semantic. Components and apps reference semantic tokens only.
- Every semantic token references a primitive. No raw values at the semantic layer.
- CSS variable names are prefixed `--tds-` and derived from the token path (for example `color.primary` → `--tds-color-primary`).
- The Tailwind preset exposes **only** tokens: semantic colors, the font-size scale, spacing, radii, shadows, font family. It replaces Tailwind's default palette and scales instead of extending them, so out-of-system values aren't available. Primitives are not exposed in the preset.
- The proposal works from the inventory, never from raw code: counts and values come from the audit.
- Values the proposal must account for in `tome`: the cyan and lime scales, `#00acc1` background, the shadcn-style roles (`background`, `card`, `primary`, `muted`, `border`…), black at various opacities for text, the custom font-size scale (base 12px), Comfortaa, `--radius`, and header / footer heights.
- The generated CSS, preset and site page are rebuilt from the JSON on every build. They're never edited by hand.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | DTCG JSON as the only source | Stack-neutral, standard, readable by agents. |
| 2 | Preset replaces Tailwind defaults instead of extending | Agents and developers can't reach for values outside the system. |
| 3 | Primitives not exposed to apps | Enforces "semantic only" without lint rules. |
| 4 | Proposal is a Claude Code skill, approval is the user editing a file | No custom UI needed in v1. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | Every color cluster and scale in the `tome` inventory is either mapped to a token or listed as dropped with a reason. | |
| 2 | `toto-design/styles.css` and the Tailwind preset are generated from the JSON by the build and published. | |
| 3 | An app that imports `styles.css` and uses the preset can style an element with a semantic token class, and it renders with the token's value. | Test in `ds-site`. |
| 4 | A class using a Tailwind default color (for example `bg-red-500`) produces no style with the preset. | |
| 5 | The Tokens page shows every token from the JSON, and updates when the JSON changes. | |
| 6 | The tokens JSON is included in the published package. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | Which tool builds the CSS and preset from DTCG JSON (Style Dictionary or a small custom script)? | Style Dictionary's DTCG support not verified. Check docs. |
| 2 | Target Tailwind 3 or 4 for the preset? Apps are on 3 today. | Tailwind 4 configures themes differently. May need to support 3 first. |
| 3 | Is opacity a token (`text-muted` as black at 50%) or a modifier apps can use freely? | `tome` uses `text-black/50`, `/60`, `/70`, `/80`. |
| 4 | Is Comfortaa loaded by `toto-design/styles.css` or by each app? | Loading from Google Fonts inside a library affects every app. |
| 5 | Where does the `propose-tokens` skill live: in `toto-ui` or in a skills repo? | |
