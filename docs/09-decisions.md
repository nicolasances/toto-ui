# Decisions

Decisions taken during the initial design (December 2026).

| # | Decision | Rejected | Why |
|---|----------|----------|-----|
| 1 | Extract from **one seed repo** (`toto-reactjs-expenses`); after that, the design system is the source of truth for all products. | Continuous extraction from many repos. | Extraction from one repo is hard enough. Reconciling many repos isn't needed when one app already carries the look. |
| 2 | **React only**: tokens + React/TSX components. | Web Components, framework-neutral components. | All Toto apps are React / Next.js PWAs. Tokens stay stack-neutral (DTCG JSON) in case that changes. |
| 3 | New package **`toto-ds`**, in a monorepo with `toto-react`. | Putting the design system inside `toto-react`. | A design system should be purely visual. `toto-react` mixes UI with API clients and voice. |
| 4 | **Hybrid extraction**: script scans, agent proposes, human approves. Audit stays as a reusable CLI. | Pure script; pure agent; one-shot generator. | Scripts are good at facts, agents at naming. Keeping the CLI gives drift detection for free. |
| 5 | Components styled with **plain CSS + `--tds-*` variables**. Tailwind preset for app code. | Tailwind in the library; CSS Modules; CSS-in-JS. | No Tailwind coupling for consumers, works with server components. |
| 6 | **One look**, two token layers (primitive → semantic). | Per-product themes, dark mode. | All products share one brand. The semantic layer leaves room for themes later. |
| 7 | **Custom Next.js docs site** driven by the manifests. | Storybook. | One source for people and agents, no duplicated stories. |
| 8 | Agents use **docs in the npm package + a Claude Code skill**. | MCP server, lint enforcement (both deferred). | Versioned with the code, nothing to host. MCP and lint can be added on the same data later. |
| 9 | v1 = tokens, ~9 primitives, layout components, site, agent docs, **expenses app migrated**. | Library without a real consumer; charts in v1. | A design system nobody uses drifts from reality. Charts need their own palette work. |
| 10 | Include **layout components** (`AppShell`, `Stack`/`Row`, `Screen`). | Layout tokens only. | Every PWA rewrites its app shell. It also gives agents one starting point for page structure. |
