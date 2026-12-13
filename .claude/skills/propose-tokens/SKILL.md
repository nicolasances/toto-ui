---
name: propose-tokens
description: Proposes the toto-design tokens from a toto-design-audit inventory.json (writes tokens-proposal.md), and on the maintainer's approval writes tokens/primitives.json and tokens/semantic.json. Use after the first audit of tome, or when the tokens need to be re-proposed.
---

# Propose tokens

Two steps, with the maintainer in between: **propose**, then **accept**. Never accept on your own.

Counts and values come **only** from `inventory.json`. Never read the audited app's code.

## Step 1: Propose

1. Check the inventory: `npx tsx packages/toto-design/scripts/propose-check.ts <inventory.json>` (run from the repo root; `-w` not needed). It stops with a clear message on a `schemaVersion` this skill doesn't know (supported: see `SUPPORTED_SCHEMA_VERSION` in `scripts/propose/InventoryReader.ts`). If it stops, report the message and quit.
2. Write `packages/toto-design/tokens/tokens-proposal.md` with these sections:
   - **Primitive palette**: from `colorClusters` (use the representative) and the most used colors. Alpha colors are primitives (`black-a50`).
   - **Semantic tokens** grouped `text.*`, `surface.*`, `border.*`, `action.*`, `status.*`, each mapped to one primitive. Opacity is a semantic role (`text.muted`), never a modifier. Say how many text levels are really needed.
   - **Scales**: fontSize, fontWeight, lineHeight, spacing, radius, shadow, zIndex, breakpoint, plus header and footer heights (`size.*`) and the font family (Comfortaa).
   - For every token: the inventory values it replaces, with usage counts.
   - **Dropped values**: every inventory value not kept, with the reason (merged into X, used once, broken, from a dependency). Broken values come from `problems`.
3. Write every inventory value in backticks, exactly as in the inventory (`` `#00acc1` ``, `` `10.5px` ``). Then check coverage: `npx tsx packages/toto-design/scripts/propose-check.ts <inventory.json> packages/toto-design/tokens/tokens-proposal.md`. Fix the proposal until it passes: every color cluster and every scale value must be mapped or dropped.
4. Stop and ask the maintainer to review and edit the proposal.

## Step 2: Accept (only when the maintainer says so)

1. Re-read the (possibly edited) proposal. Write `tokens/primitives.json` and `tokens/semantic.json` in the DTCG format of the existing files (every semantic token is one `{reference}` to a primitive), replacing the previous set, including the `$description`. Primitives and semantic tokens share one name space: a name can't be in both files (`spacing.4` semantic, `spacing.16px` primitive). Write `$type` first in each group.
2. Run `npm run build -w packages/toto-design` and `npm test -w packages/toto-design`. The build's rule checks must pass.
3. Check the `ds-site` test page still meets the pipeline checks.
4. Commit the proposal next to the JSON.
5. Bump `toto-design` to `0.2.0` and publish through the workflow.
