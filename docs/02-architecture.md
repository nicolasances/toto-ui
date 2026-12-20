# Architecture

## Repo layout
`toto-ui` is an npm workspaces monorepo.

```
toto-ui/
├── packages/
│   ├── toto-design/           design system: tokens + UI components
│   │   ├── tokens/*.json          W3C design tokens (primitive → semantic)
│   │   ├── src/components/        React/TSX + plain CSS
│   │   ├── manifests/*.json       one per component: purpose, props, variants, do/don't, examples
│   │   ├── AGENTS.md              entry point for coding agents, shipped in the npm package
│   │   └── dist/                  generated: styles.css, tailwind-preset, JS
│   ├── toto-design-audit/     CLI: scan a repo, report values and drift
│   └── toto-react/            existing shared library, moved in here
├── apps/
│   └── ds-site/               Next.js docs site
└── templates/
    └── next-app/              template of a new Toto web app (#51)
```

## How the parts depend on each other

```
tokens/*.json ──build──▶ styles.css (--tds-* variables)
      │                  tailwind-preset
      │
      ├──────────────▶ toto-design components (use only semantic tokens)
      │                      │
manifests/*.json ────────────┼──▶ ds-site (for people)
      │                      │
      └──────────────────────┴──▶ AGENTS.md + manifests in the npm package (for agents)

toto-react ──depends on──▶ toto-design
Toto apps  ──depend on───▶ toto-design (+ toto-react if they need API/voice)
toto-design-audit ──reads───▶ tokens/*.json, and scans any app
```

The tokens and the manifests are the only things written by hand. CSS variables, the Tailwind preset, the docs site pages and the agent docs are all derived from them, so they can't drift apart.

## Why a separate `toto-design` package
`toto-react` contains API clients (`TotoAPI`, `GoogleTTSAPI`, `WhisperAPI`), voice hooks and server routes next to a few UI components. A design system should be purely visual: agents treat whatever a package exports as "the things to build with", and API clients muddy that.

So:
- **`toto-design`**: tokens and pure UI components. No data fetching, no business logic.
- **`toto-react`**: keeps the API clients, voice and chat features. Depends on `toto-design` and uses its tokens and components.

The UI components currently in `toto-react` (`RoundButton`, `TotoList`, `SideMenu`, `MaskedSvgIcon`) move to `toto-design`. `toto-react` re-exports them for one version so existing apps don't break.

## Stack
- React 19, Next.js 15 (same as the apps)
- TypeScript
- Plain CSS with CSS custom properties for component styles
- Tailwind preset for app-level code (optional for consumers)
