# Features

This folder breaks the concept in [`docs/`](../README.md) into features for the `toto-ui` codebase.

## Slicing approach
`toto-ui` is neither a frontend app nor a backend microservice: it's a component library, a CLI, a docs site and agent docs in one monorepo. The features follow the **vertical slice** principle: each feature delivers something a consumer can use end-to-end. A consumer is a Toto app, a coding agent, or the person maintaining the design system.

In practice this means a component feature isn't done when the component renders. It's done when the component is styled with tokens, documented in its manifest, visible on the docs site and listed in `AGENTS.md`. F04 builds that pipeline, so every component feature after it flows through all the outputs.

Each feature uses the microservice template, with "Key Endpoints" replaced by **Key Interfaces**: CLI commands, package exports, generated files, site pages.

## Feature list

| # | Feature | Depends on | Roadmap step |
|---|---------|------------|--------------|
| [F01](F01-monorepo-foundation.md) | Monorepo foundation (implemented) | – | 0 |
| [F02](F02-audit-inventory.md) | Audit: repo inventory | F01 | 1 |
| [F03](F03-design-tokens.md) | Design tokens (implemented) | F01, F02 | 2 |
| [F04](F04-app-shell-and-layout.md) | App shell, layout primitives and the component docs pipeline (implemented) | F03 | 3, 5, 6 |
| [F05](F05-buttons-and-icons.md) | Buttons and icons (implemented) | F04 | 3 |
| [F06](F06-text-inputs.md) | Text inputs (implemented) | F04 | 3 |
| [F07](F07-cards-and-lists.md) | Cards and lists (implemented) | F05 | 3 |
| [F08](F08-progress-and-loading.md) | Progress and loading (implemented) | F04 | 3 |
| [F09](F09-side-menu.md) | Side menu (implemented) | F05 | 3 |
| [F10](F10-toto-react-on-toto-design.md) | `toto-react` builds on `toto-design` (implemented) | F01, F05, F07, F09 | 0 (second half) |
| [F11](F11-audit-drift.md) | Audit: drift detection | F02, F03, F04 | after v1 in the docs, pulled into v1 here (see below) |
| [F12](F12-agent-workflow-skill.md) | Agent workflow skill | F04, F11 | 6 |

F05–F09 are independent of each other apart from the noted dependencies, and can be built in any order.

## Coverage check

Every part of the concept is owned by a feature:

| Concept (doc) | Owning feature(s) |
|---------------|-------------------|
| npm workspaces monorepo, repo layout ([02](../02-architecture.md)) | F01 |
| `toto-react` moved into the monorepo ([02](../02-architecture.md), [08](../08-roadmap.md) step 0) | F01 (move as-is), F10 (depend on `toto-design`, re-exports, restyle) |
| Tokens: DTCG JSON, primitive → semantic, `styles.css`, Tailwind preset ([03](../03-tokens.md)) | F03 |
| Audit: scan, Tailwind resolution, clustering, inventory + report ([04](../04-extraction-audit.md) steps 1) | F02 |
| Agent proposal + approval of tokens and component candidates ([04](../04-extraction-audit.md) steps 2–3) | F03 (tokens), each component feature (component candidates) |
| Drift detection ([04](../04-extraction-audit.md)) | F11 |
| Plain-CSS styling rules ([05](../05-components.md)) | F04 (establishes), F05–F09 (follow) |
| Primitives ([05](../05-components.md)) | F05 Button, Icon · F06 TextInput, TextArea, Label, SearchInput · F07 Card, List · F08 ProgressBar, Loader · F09 SideMenu |
| Layout: `AppShell`, `Stack`/`Row`, `Screen`/`Section` ([05](../05-components.md)) | F04 |
| Component manifests ([05](../05-components.md)) | F04 (schema), F05–F09 (one per component) |
| Docs site: Tokens, Components, Component, Layout, Drift pages ([06](../06-docs-site.md)) | F01 (app), F03 (Tokens), F04 (Components, Component, Layout), F11 (Drift) |
| `AGENTS.md` + manifests + tokens shipped in the package ([07](../07-coding-agents.md)) | F04 (generated), F03 (tokens) |
| Claude Code skill `build-ui-with-toto-design`, `CLAUDE.md` line ([07](../07-coding-agents.md)) | F12 |

### Deliberately not covered
- **Migrating `tome` onto `toto-design`** (roadmap step 4). Out of scope for this feature set.
- **After-v1 items**: lint rules, MCP server, theme layer / dark mode, charts palette, audit in CI.

### Deviations from the roadmap
- **Drift detection (F11) is in v1.** The docs list it under "after v1", but the agent skill (F12) runs the audit on changed files before finishing, and the docs site has a Drift page. Both need drift mode, so it's pulled in.
- **The `tome` migration is out**, so the roadmap's "done when" for components ("`tome` looks the same") is replaced by per-component success criteria, and the agent layer is validated on a new screen instead.
