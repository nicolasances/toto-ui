# Coding agents

The goal: when an agent builds UI in a Toto app, it uses `toto-design` components and tokens instead of improvising.

There are two mechanisms in v1.

## 1. Docs shipped in the npm package
The `toto-design` package contains:
- `AGENTS.md`: the entry point. The rules (semantic tokens only, check for an existing component first, start pages from `AppShell`), and an index of components.
- `manifests/*.json`: one per component.
- `tokens/*.json`: the tokens.

Why in the package: the docs are versioned with the code, so an agent always reads the docs for the version actually installed. Works for any agent, offline, with no server.

Each Toto app's `CLAUDE.md` gets one line pointing to it:

```md
UI must use toto-design. Read node_modules/toto-design/AGENTS.md before building or changing UI.
```

## 2. A Claude Code skill
A skill (working name `build-ui-with-toto-design`) holds the **workflow**, while the package docs hold the **facts**:

1. Read `AGENTS.md` and the manifests.
2. Look for an existing component before writing anything new.
3. Compose screens from `AppShell` and the layout primitives.
4. Style only with semantic tokens (CSS variables or the Tailwind preset).
5. Run `toto-design-audit` on the changed files before finishing, and fix the drift.
6. If a needed component doesn't exist, propose it for `toto-design` instead of writing a one-off in the app.

## Not in v1
| Option | Why later |
|--------|-----------|
| **MCP server** (`list_components`, `get_component`, `get_tokens`, `audit`) | Another service to build, host and version, and it can get out of sync with the version installed in an app. Useful later for agents that don't have the repo checked out, or for non-Claude tools. It would read the same manifests. |
| **Lint rules** (ban raw hex/px values, flag raw `<button>` where a component exists) | Agents follow lint errors more reliably than prose, so this is the strongest guardrail. Left out of v1; the audit CLI already detects the same problems and can be turned into lint rules later. |
