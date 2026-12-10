# toto-ui

The design system for the Toto PWA portfolio: one look, one set of components, shared by every Toto app and by the coding agents that build them.

> **Status:** planning. Nothing is built yet. The docs describe what we're going to build and why.

## What's in here (planned)

| Part | What it is |
|------|------------|
| `packages/toto-design` | Design tokens and UI components (React, plain CSS). |
| `packages/toto-design-audit` | CLI that scans a repo for colors, sizes and spacing, and reports drift from the tokens. |
| `packages/toto-react` | The existing shared library (API clients, voice, chat). Moves in here and builds on `toto-design`. |
| `apps/ds-site` | Next.js site to browse the tokens and components. |

## Docs

Start with [docs/README.md](docs/README.md).
