# F12 – Agent workflow skill

## 1. Purpose & Scope
A Claude Code skill, working name **`build-ui-with-toto-design`**, that gives coding agents the workflow for building UI in a Toto app with `toto-design`. The facts (rules, component index, manifests, tokens) already ship in the package via `AGENTS.md` (F04). The skill holds the steps. See [coding agents](../07-coding-agents.md).

Also part of this feature: the standard line that each Toto app adds to its `CLAUDE.md` to point agents to `toto-design`.

**Out of scope**:
- An MCP server (after v1)
- Lint rules (after v1)
- Adding the `CLAUDE.md` line to each app's repo (done when each app adopts `toto-design`). New apps get it from the app template: `templates/next-app/CLAUDE.md` (#51).

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Claude Code skill | `build-ui-with-toto-design` | The workflow agents follow when building or changing UI. |
| Snippet | `CLAUDE.md` line for apps | Documented in `toto-ui` and in `AGENTS.md`. |

### Interface: `build-ui-with-toto-design`
**Description:** The workflow:
1. Read `node_modules/toto-design/AGENTS.md` and the manifests of the components that might apply.
2. Look for an existing `toto-design` component before writing anything new.
3. Start every new screen from `AppShell` and compose with the layout primitives.
4. Style only with semantic tokens (CSS variables or the Tailwind preset).
5. Run `toto-design-audit` in drift mode on the changed files, fix the findings, and repeat until clean.
6. If a needed component doesn't exist, don't write a generic one-off in the app. Write it as a local component clearly marked as a `toto-design` candidate, and tell the user it should be proposed for `toto-design`.

**Expected Use Case:** A user asks an agent to build a screen in a Toto app. The skill triggers on UI work in an app that depends on `toto-design`.

## 4. Business Logic
- The skill contains no facts about specific components or token values. Those come from the installed package, so the skill never goes stale when `toto-design` changes.
- The skill tells the agent to report what it reused, what it created, and the drift result at the end.
- The `CLAUDE.md` line points to `AGENTS.md` inside `node_modules`, so the docs match the installed version.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | Workflow in the skill, facts in the package | The skill stays valid across `toto-design` versions. |
| 2 | Drift check as the agent's done condition | A concrete, checkable signal instead of "follow the guidelines". |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | An agent with the skill builds a new screen in a Toto app (or in `ds-site` as a sample app), using `AppShell` and `toto-design` components, with zero drift findings. | Replaces the roadmap's "second app" check, since app migration is out of scope. |
| 2 | Without being told the component names, the agent picks `Button`, `Card`, `List` etc. for a typical screen. | |
| 3 | When the agent needs a component that doesn't exist, it marks it as a candidate and says so. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | Where does the skill live: in `toto-ui`, or in the skills repos (`skills-coding`, `skills-local`)? | |
| 2 | Should the skill be packaged as a Claude Code plugin so it's easy to install in each app? | |
| 3 | Which app is the test bed for success criterion 1? | `tome` migration is out of scope. Candidate: an app created from `templates/next-app` (#51), which already ships the standard `CLAUDE.md` line. |
