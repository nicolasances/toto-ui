# toto-ui

The design system for the Toto PWA portfolio: one look, one set of components, shared by every Toto app and by the coding agents that build them.

> **Status:** early. The monorepo foundation (F01) is done; the docs describe what we are going to build and why.

## What is in here

| Part | What it is |
|------|------------|
| `packages/toto-design` | Design tokens and UI components (React, plain CSS). |
| `packages/toto-design-audit` | CLI that scans a repo for colors, sizes and spacing, and reports drift from the tokens. |
| `packages/toto-react` | The shared library (API clients, voice, chat), published to npm from here. Will build on `toto-design` (F10). |
| `apps/ds-site` | Next.js site to browse the tokens and components. |
| `templates/next-app` | The template of a new Toto web app: Next.js on `toto-design`, with Google sign-in, the side menu and Cloud Run deployment. See its `TEMPLATE.md`. |

## Docs

Start with [docs/README.md](docs/README.md).
