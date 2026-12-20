---
name: propose-tokens
description: Proposes the toto-design tokens from a toto-design-audit inventory.json (writes tokens-proposal.md), and on the maintainer's approval writes tokens/primitives.json and tokens/semantic.json. Use after the first audit of tome, or when the tokens need to be re-proposed.
---

# Propose tokens

Two steps, with the maintainer in between: **propose**, then **accept**. Never accept on your own.

Counts and values come **only** from `inventory.json`. Never read the audited app's code.

## Step 1: Propose

1. Check the inventory: `npx tsx packages/toto-design/scripts/propose-check.ts <inventory.json>` (run from the repo root; `-w` not needed). It stops with a clear message on a `schemaVersion` this skill doesn't know (supported: see `SUPPORTED_SCHEMA_VERSION` in `scripts/propose/InventoryReader.ts`). If it stops, report the message and quit.
2. Write `packages/toto-design/tokens/tokens-proposal-<version>.md` (the version being proposed). Earlier proposals stay as they are, with a "superseded" note at the top pointing to the new one. Follow the token rules of F03 (decisions 7, 15, 16):
   - **Primitive palette**: full ramps only. Every hue is built in full as 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950 (see `scripts/palette`), never only the steps the audit counted. Pick the hues from `colorClusters` (use the representative) and the most used colors. The only alpha primitives are the black and white scales (`black-a10`, `white-a40`...). Never a colored alpha: a state takes a ramp step or a black/white overlay.
   - **Semantic tokens** named by role, in five groups: `text.*`, `surface.*`, `border.*`, `feedback.<kind>.{fg,bg,border}` and `state.*`. Never by appearance (`muted`, `light`) and never an `action.*` or `status.*` group: actions are surfaces. Each maps to one primitive. Opacity is a semantic role, never a modifier. Say how many text levels are really needed. Merge tokens with the same value in the same role.
   - **onSurfaces**: every `text.*`, `feedback.*.fg` and `border.focus*` token lists the surfaces it may be used on (as `$extensions.toto.onSurfaces` in the token file, per issue #42). If the token files do not declare it yet, write "none declared yet", never invent it.
   - **Scales**: fontSize, fontWeight, lineHeight, spacing, radius, shadow, zIndex, breakpoint, plus the layout sizes (`size.*`), `contentWidth`, `motion` and the font family (Comfortaa).
   - For every token: why it exists, and the inventory values or old names it replaces, with usage counts. Put the token name alone in the first cell of its table row, in backticks (`` `color.text.primary` ``): the check reads only that cell.
   - **Dropped values**: every inventory value not kept, with the reason (merged into X, used once, broken, from a dependency). Broken values come from `problems`.
3. Write every inventory value in backticks, exactly as in the inventory (`` `#00acc1` ``, `` `10.5px` ``). Then check the proposal: `npx tsx packages/toto-design/scripts/propose-check.ts <inventory.json> packages/toto-design/tokens/tokens-proposal-<version>.md`. Fix the proposal until it passes both checks: every color cluster and scale value is mapped or dropped (coverage), and the token rules above hold (ramps without gaps, black/white alpha only, role groups, onSurfaces). The rules live in `scripts/propose/ProposalRules.ts`.
4. Stop and ask the maintainer to review and edit the proposal.

## Step 2: Accept (only when the maintainer says so)

1. Re-read the (possibly edited) proposal. Write `tokens/primitives.json` and `tokens/semantic.json` in the DTCG format of the existing files (every semantic token is one `{reference}` to a primitive), replacing the previous set, including the `$description`. Primitives and semantic tokens share one name space: a name can't be in both files (`spacing.4` semantic, `spacing.16px` primitive). Write `$type` first in each group.
2. Run `npm run build -w packages/toto-design` and `npm test -w packages/toto-design`. The build's rule checks must pass.
3. Check the `ds-site` test page still meets the pipeline checks.
4. Commit the proposal next to the JSON.
5. Bump `toto-design` and publish through the workflow.
