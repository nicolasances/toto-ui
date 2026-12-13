# F02 – Audit: repo inventory

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Status:** Implemented (#4, #5, #6, #7). The `toto-design-audit` package and its `<path> [--out] [--color-threshold]` command produce `inventory.json` (`schemaVersion` 4, see the [package README](../../packages/toto-design-audit/README.md)) and `report.md`: plain CSS, inline style and Tailwind values (resolved through the app's own Tailwind 3 and config), color clusters, scales, problem flags, the values of dependencies in a separate section, and component candidates with import counts and name-similar duplicate groups.

## 1. Purpose & Scope
A CLI, `toto-design-audit`, that scans a React / Next.js repo and produces a factual inventory of its visual values and component candidates. It's step 1 of the hybrid extraction described in [extraction and audit](../04-extraction-audit.md): the script produces the facts, and an agent and the user interpret them later (F03).

The first target is `tome`, which is styled mostly with Tailwind classes, so resolving Tailwind classes to real values is a core requirement, not an extra.

**Out of scope**:
- Comparing against `toto-design` tokens and reporting drift (F11)
- Proposing token names or deciding which components are generic (F03, done by an agent)
- Changing the scanned repo in any way. The audit is read-only.
- Non-React stacks

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| CLI command | `toto-design-audit <path>` | Scans the repo at `<path>` and writes the inventory and the report. |
| Output file | `inventory.json` | Machine-readable inventory. Input for the token proposal (F03). |
| Output file | `report.md` | Human-readable summary of the same inventory. |
| npm package | `toto-design-audit` | Published from `packages/toto-design-audit`, runnable with `npx`. |

### Interface: `toto-design-audit <path>`
**Description:** Reads every CSS file and every TSX/JSX file in the repo (excluding `node_modules`, build output, tests and `docs` folders), extracts visual values, resolves them to concrete values, clusters near-duplicates, and writes `inventory.json` and `report.md` to an output folder (default: current directory, configurable).

**Expected Use Case:** The design system maintainer runs it on `tome` to bootstrap the tokens. Later, it's run on other Toto apps to see what they use before adopting `toto-design`.

## 4. Business Logic

**What is collected**
- Colors, font sizes, font weights, font families, line heights, spacing (padding, margin, gap), sizes (width, height), radii, borders, shadows, opacities, z-indexes, breakpoints, transition durations.
- From these sources: CSS files (including `@apply`), CSS custom property declarations, inline `style` props, `className` strings, and class names passed to `cn()`, `clsx()` and `cva()`.

**Tailwind resolution**
- Tailwind classes are resolved through the scanned repo's own Tailwind config, including its `extend` overrides. In `tome`, `text-base` must resolve to 12px, not Tailwind's default 16px.
- Opacity modifiers are resolved: `text-black/50` is black at 50% opacity.
- Arbitrary values (`text-[11px]`, `rounded-[18px]`, `bg-[#5ddef4]`) are read as-is.
- Classes that reference CSS variables (`bg-primary` → `var(--primary)`) are resolved through the variable declarations found in the CSS.
- Classes with responsive or state prefixes (`md:`, `hover:`, `xl:`) are counted with their prefix recorded.
- Classes built dynamically at runtime (string concatenation with variables) can't be resolved reliably. They're listed as "unresolved" with their location, never guessed.

**Clustering**
- Colors are clustered by perceptual distance (a configurable threshold). Each cluster lists its members, their usage counts, and a suggested representative (the most used member).
- Sizes are grouped per property type and listed as a sorted scale with usage counts, so gaps and near-duplicates (11px vs 12px) are visible.

**Usage and locations**
- Every value records its usage count and each file and line where it appears.
- Every value records which source it came from (Tailwind class, arbitrary value, CSS, inline style, CSS variable).

**Problems flagged**
- CSS variables declared but never used.
- CSS variables whose value isn't a valid value for how they're used (for example an HSL triple like `0 0% 3.9%` used directly as a color).
- Theme blocks (such as `.dark`) that nothing activates.

**Component candidates**
- Lists every React component with: name, file, number of files that import it, and whether it comes from a shared package (`toto-react`, shadcn's `components/ui`, found through `components.json`).
- Flags likely duplicates by name similarity (for example `RoundButton` defined locally and imported from `toto-react`).
- The audit doesn't decide what is generic. It provides the facts.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Deterministic and read-only. No AI in the CLI. | Reproducible facts. Counting and value resolution are things models do badly. |
| 2 | Resolve Tailwind classes through the repo's own config | The seed app is Tailwind-first and overrides the default scale. Without this, the inventory is wrong. |
| 3 | Unresolvable values are reported, not guessed | The inventory must be trustworthy. |
| 4 | Separate package from `toto-design` | `toto-design` stays free of parsing dependencies. |
| 5 | The output folder must be outside the scanned repo | Running from inside the repo with the default `./toto-design-audit/` would write into it. The command stops with an error instead. |
| 6 | Only the root `.gitignore` is honored | Nested `.gitignore` files are not read. |
| 7 | Run the app's own Tailwind 3 to resolve classes. Tailwind 4 is not supported for now. | Resolution matches what the app builds. Tailwind 4 stops the Tailwind resolution with a message and the rest of the audit still runs. |
| 8 | Color clustering at ΔE 3 by default (CIEDE2000), clusters are suggestions only | `values` is never merged or rewritten. Whether to merge is a design decision (F03). |
| 9 | Sizes are listed as sorted scales, never merged | 11px vs 12px is for a person to decide. |
| 10 | Values from dependencies go in a separate `dependencies` section | The counts of the app stay its own. |
| 11 | `inventory.json` carries a `schemaVersion` | Consumers (F03, F11) can detect a format change. Bumped on every breaking change; now 4. |
| 12 | What cannot be resolved is listed in `unresolved`, never guessed | Same as decision 3, applied to class names and inline values built at runtime. |
| 13 | Component duplicates are found by name similarity only (last two words of the name) | Cheap and explainable. Visual or structural similarity is out of scope. The audit provides facts: which components are generic is decided in F03 and the component features. |
| 14 | Imports are resolved through the app's tsconfig `paths` / `baseUrl`. Namespace imports and barrel re-exports are not followed. | Keeps counts honest and simple. A component only reachable through those paths shows fewer imports. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | Running it on `tome` produces `inventory.json` and `report.md` without errors. | |
| 2 | Spot checks match the source: `bg-cyan-800` resolves to `#155e75`, `text-base` to 12px, `text-black/50` to black at 50%. | |
| 3 | Usage counts for a sample of values match a manual search of the repo. | e.g. `bg-cyan-800`, `bg-lime-200`. |
| 4 | `tome`'s HSL-triple variables are flagged as invalid colors, and its `.dark` block as unused. | |
| 5 | `RoundButton` (local and from `toto-react`) appears as a likely duplicate. | |
| 6 | Running it twice on the same repo gives identical output. | |
| 7 | Runs on the scanned repo without modifying any file. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | Which parsers to use for CSS and TSX, and how to load a repo's Tailwind config (Tailwind 3 vs 4)? | Closed. Decided for CSS and TSX: PostCSS and the TypeScript compiler API. Decided for Tailwind: only Tailwind 3 is supported. The audit runs the app's own installed Tailwind with its config (loaded through `tailwindcss/loadConfig`) on the collected classes (#5). Tailwind 4 stops Tailwind resolution with a message. |
| 2 | Default color clustering threshold? | Closed. Decided (#6): CIEDE2000 ΔE 3, configurable with `--color-threshold`. Alpha is part of the color. Revisit when run on `tome` if the clusters are too loose or too tight. |
| 3 | Should the inventory include values from `toto-react`'s components as used by the app (inside `node_modules`)? | Closed. Decided (#5): yes, as a separate `dependencies` section per package, for the `node_modules` folders in the Tailwind `content` setting. Their values are not counted in the app's own values. |
