# Roadmap (v1)

Each step builds on the previous one.

| # | Step | Done when |
|---|------|-----------|
| 0 | **Monorepo setup.** npm workspaces, move `toto-react` in. | `toto-react` builds and publishes from here, and the local/published switch still works in the apps. |
| 1 | **Audit CLI.** `toto-design-audit` scans `tome`, resolving Tailwind classes through its config. | `inventory.json` and a readable report, with near-duplicate values clustered. |
| 2 | **Tokens.** Agent proposal from the inventory, reviewed and approved. Build step for CSS variables and the Tailwind preset. | `tokens/*.json`, `styles.css`, `tailwind-preset` generated. |
| 3 | **Components.** `AppShell` first, then the primitives and layout components, each with its manifest. | All v1 components in [components](05-components.md) exist, use only semantic tokens, and have manifests. |
| 4 | **Migrate `tome`.** | Looks the same (screenshots before/after), local primitives deleted, audit shows no drift. |
| 5 | **Docs site.** | Tokens, components, layout and drift pages rendered from the JSON. |
| 6 | **Agent layer.** `AGENTS.md`, the skill, one line in each app's `CLAUDE.md`. | An agent builds a new screen in a second Toto app using only `toto-design`, with no drift. |

## Risks to watch
- **Moving `toto-react`** changes its publish pipeline. Verify publishing and the local/published switch before migrating any app.
- **Merged colors** change the look slightly. Check `tome` screen by screen.
- **Tool versions** (Style Dictionary, CSS/TSX parsers, Tailwind 3 vs 4) are not verified yet. Check their docs before step 1 and 2.

## After v1
- Lint rules from the audit
- MCP server over the manifests
- Theme layer / dark mode, if a product needs it
- Charts and data visualization palette
- Audit as a CI check in each app
