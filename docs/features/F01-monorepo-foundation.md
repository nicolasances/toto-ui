# F01 – Monorepo foundation

![Status](https://img.shields.io/badge/status-implemented-brightgreen?style=flat-square)

> **Progress:** fully implemented (issues #1 and #3). Workspaces, `toto-design`, `ds-site`, CI and the per-package publish workflow (which typechecks and tests every workspace before publishing, #53) with npm trusted publishing (`scripts/publish-packages.sh`, see [publishing](../publishing.md)) are in place. `toto-react` was moved in with its history and is published from here as 0.1.3. Local mode (linking an app to a sibling checkout) is discontinued; see [developing](../developing.md).

## 1. Purpose & Scope
Set up `toto-ui` as an npm workspaces monorepo that every later feature builds on. At the end of this feature:

- the monorepo installs, builds and tests from the root
- an empty but publishable `toto-design` package exists
- `toto-react` lives in the monorepo **as-is** and still builds and publishes as before, so the apps that depend on it are unaffected
- an empty `ds-site` Next.js app runs locally and consumes `toto-design` through the workspace link

Moving `toto-react` first is deliberate: it's the riskiest structural change (publish pipeline, the local/published switch used by the apps), so it's verified before anything depends on it.

**Out of scope**:
- Any tokens or components (F03 onwards)
- Making `toto-react` depend on `toto-design`, re-exports, restyling (F10)
- The audit CLI package contents (F02)
- Deploying `ds-site`: done after this feature, see [docs site, Hosting](../06-docs-site.md) (#61)

## 2. Key Interfaces

| Interface type | Name | Description |
|----------------|------|-------------|
| Repo layout | `packages/toto-design`, `packages/toto-react`, `apps/ds-site` | Workspace folders, as in [architecture](../02-architecture.md). `packages/toto-design-audit` is created in F02. `templates/next-app` (the template of a new Toto app, #51) is a workspace too, so CI builds and tests it against the current packages; it is private and never published. It deploys to Cloud Run and GKE (#55): its `terraform/` folder holds the files a new app copies to toto-terra and toto-terra-gke, which CI does not check. |
| npm package | `toto-design` | Name reserved and published (empty, pre-1.0 version). Exposes an empty JS entry and an empty `styles.css` entry, so apps can already install and import it. |
| npm package | `toto-react` | Same name, same exports, same consumers as today. Published from the monorepo. |
| Root scripts | build / test / typecheck across all workspaces, and per workspace | Single entry point for developers and agents. |
| Local app | `ds-site` | Next.js app with one placeholder page that imports `toto-design`. Runs locally. |

### Interface: `toto-react` publishing from the monorepo
**Description:** `toto-react` is built and published from `packages/toto-react` with the same package name, entry points (`.`, `./server`, `./server/stt`, `./server/tts/synthesize`) and type definitions as the current published version.

**Expected Use Case:** Toto apps keep installing `toto-react` from npm with no change. There is no local mode: changes are developed and checked in `ds-site` (same workspace), and to check one in a real app, a version is published and installed from npm. See [developing](../developing.md).

### Current state of `toto-react` (before the move)
- **Source:** GitHub repo `nicolasances/toto-react`, about 31 commits. Published version 0.1.2.
- **Build:** `tsup`, CommonJS and ESM output with type definitions, four entry points. `react`, `react-dom` and `next` are external and declared as peer dependencies.
- **Publishing:** a GitHub Actions workflow (`publish.yml`) runs on every push to `main`, builds, and runs `npm publish --access public` using an `NPM_TOKEN` repository secret (token-based publishing, which npm is phasing out).
- **Docs:** `docs/how-to` (per-component guides, the source-switching guide) and `docs/specs`.
- **Styling:** components use Tailwind classes, which is why apps add `node_modules/toto-react` to their Tailwind `content`. (Changed in F10.)

## 4. Business Logic
- The repo root is private and never published. Only workspace packages are published.
- One lockfile at the root.
- `toto-design` and `toto-react` keep independent versions.
- `toto-react`'s git history is preserved when it's moved in, so `git log` on its files still shows past commits.
- `toto-react`'s docs (`docs/how-to`, `docs/specs`) move with it, into `packages/toto-react/docs`.
- `ds-site` resolves `toto-design` through the workspace link, never from the npm registry.
- **Publishing from the monorepo:** each package publishes on its own. A push to `main` publishes a package only if its files changed **and** its version in `package.json` isn't already on npm. Today's workflow publishes on every push to `main`, which fails whenever the version wasn't bumped; the monorepo workflow must not fail for packages that didn't change.
- **Authentication uses npm trusted publishing (OIDC), not a token.** npm removed classic tokens in November 2025, and publishing directly with granular access tokens is removed in January 2027. Each package is linked on npmjs.com to `nicolasances/toto-ui` and the publish workflow. A new package's first version is published by hand, because npm only links a trusted publisher to an existing package. See [publishing](../publishing.md).
- After the move, the `nicolasances/toto-react` repo is archived, with a README pointing to `toto-ui`, so nobody pushes (and publishes) from two places.

## 5. Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | npm workspaces, no Turborepo / Nx | Matches the npm setup of all Toto apps. Few packages. A build orchestrator can be added if builds get slow. |
| 2 | Move `toto-react` in before any component work | It's the riskiest structural step; verify publishing and the dev switch before anything depends on it. |
| 3 | Publish an empty `toto-design` early | Reserves the name and proves the publish pipeline for the new package. |
| 4 | Keep `toto-react`'s git history (subtree-style merge) | 31 commits of history are worth keeping, and it's cheap to do at move time. |
| 5 | Archive the old `toto-react` repo after the move | Two repos that both publish `toto-react` on push would conflict. |
| 6 | Package names `toto-design` and `toto-design-audit` | `toto-ds` is taken on npm by an unrelated package. Both names were free when checked (December 2026). |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| 1 | A fresh clone installs and builds all workspaces with one command from the root. | |
| 2 | `toto-react` is published from the monorepo, and a Toto app installs that version and builds without changes. | Verify with one real app. |
| 3 | Local mode is discontinued and no doc refers to it. | Replaced by [developing](../developing.md). |
| 4 | `toto-design` is published to npm and can be installed in an app. | Empty package. |
| 5 | `ds-site` runs locally and imports `toto-design` from the workspace. | |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| 1 | `toto-react`'s dev dependencies are on React 18, while the apps run React 19. Align when moving in? | Resolved: aligned to React 19 and Next `^15.1.0`; peer ranges unchanged. |
| 2 | The switch skill (`switch-toto-react-mode`) is user-level, outside this repo. | Resolved: local mode is discontinued, so the repo owner deletes the skill. |
