# Overview

## The problem
All the Toto apps are React / Next.js PWAs. Each one builds its own UI:

- Components like buttons, lists, inputs and title bars are rewritten in each app.
- Colors and sizes are hardcoded in CSS files. In `toto-reactjs-expenses`, five colors are declared as CSS variables, but most CSS uses raw hex values anyway, and some are near-duplicates (`#5ddef4` vs `#5ddef5`, `#004450` vs `#004e6c`).
- `toto-react` is the shared library, but it mixes UI components with API clients, voice and server routes.
- Coding agents have no reference for "how a Toto app looks", so they improvise: new colors, new spacing, new one-off components.

## The idea
Build one design system, **`toto-ds`**, and make it the source of truth for the look of every Toto app.

It has three capabilities:

1. **Build from a repo.** Reverse-engineer the colors, sizes, spacing and components from an existing app (`toto-reactjs-expenses` is the seed) instead of designing from scratch.
2. **Visualize.** A web app to browse the tokens and the components, with live examples.
3. **Drive coding agents.** Agents read the design system's docs and follow a skill, so the UI they build uses the existing tokens and components.

## Goals
- Every Toto app looks like it belongs to the same family.
- A new app gets a correct app shell, colors and components on day one.
- Agents reuse components instead of reinventing them.
- One source of truth: tokens and component manifests feed the CSS, the docs site and the agent docs.

## Non-goals (for v1)
- Theming per product and dark mode. All products share one look. The token structure leaves room for themes later (see [tokens](03-tokens.md)).
- Charts and data visualization. These need their own palette work.
- Support for non-React stacks.
- An MCP server or lint enforcement. Both can be added later on top of the same data (see [coding agents](07-coding-agents.md)).
