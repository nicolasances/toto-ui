# Extraction and audit

"Build from repo" means reverse-engineering the design system from an existing app instead of designing it from scratch. The seed app is `tome`.

## Approach: hybrid
Neither a pure script nor a pure agent does this well:

- A **script** is reproducible and finds every value, but it can't decide what a value *means* (is `bg-cyan-800` the "primary" or a "surface"?).
- An **agent** is good at naming and judgment, but it isn't reproducible, misses things, and is bad at counting.

So it's split in three steps:

```
1. Scan (script)          2. Propose (agent)        3. Approve (you)
toto-design-audit  ─────▶ Claude Code skill  ─────▶ edit & accept
inventory.json            reads the inventory,      → tokens/*.json
(facts: values,           proposes token names,     → component stubs
counts, locations)        scales, components
```

## Step 1: the audit CLI (`toto-design-audit`)
```
toto-design-audit <path-to-repo>
```

What it does:
- Parses CSS files and TSX/JSX (inline styles, `className` strings, `cn()` / `cva()` calls).
- **Resolves Tailwind classes to values** using the app's own Tailwind config. This matters for `tome`, where most styling is Tailwind classes: `bg-cyan-800` becomes `#155e75`, `text-base` becomes 12px (`tome` overrides the default scale), `text-black/50` becomes black at 50% opacity, and arbitrary values like `text-[11px]` are read as-is.
- Collects every color, font size, font weight, spacing value, radius, shadow, breakpoint and z-index.
- **Clusters near-duplicates.** Colors are compared by perceptual distance, so values that look the same (for example `#5ddef4` and `#67e8f9`, both used in `tome`) can be reviewed as one cluster. Sizes are grouped into the nearest scale step.
- Flags broken or unused declarations, such as CSS variables whose values aren't valid colors in the way they're used.
- Counts usages and records file and line for each value.
- Lists component candidates: components with generic names, and components used in many places.

Output: an `inventory.json` (machine-readable) and a Markdown report (human-readable).

## Step 2: the proposal
A Claude Code skill reads the inventory and writes a proposal:
- token names and the primitive → semantic mapping
- scales (spacing, font sizes)
- which components are generic (go into `toto-design`) and which are domain-specific (stay in the app)

The agent works on the inventory, not on raw code, so counts and values come from the script, not from the model.

## Step 3: approval
You edit the proposal and accept it. Accepting writes `tokens/*.json` and the component stubs.

## After v1: drift detection
The audit is not a one-off. Once tokens exist, it can be run against any Toto app:

```
toto-design-audit <path-to-app> --against toto-design
```

and it reports **drift**: hardcoded values that should be tokens, values that are close to a token but not equal to it, and local components that duplicate a `toto-design` component.

Uses:
- Migrating an existing app onto `toto-design` (the report is the to-do list).
- A check that agents run before they finish a UI task (see [coding agents](07-coding-agents.md)).
- A "drift" page on the docs site.
- Optionally, a CI check later.
