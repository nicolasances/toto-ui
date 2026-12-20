# Publishing packages

Workspace packages (`packages/*`) are published to npm by the `Publish` workflow (`.github/workflows/publish.yml`) on every push to `main`.

## How it works
- The workflow builds, typechecks and tests every workspace first. If any of them fails, nothing is published. This matters because `ci.yml` runs only on pull requests: a commit pushed straight to `main` is checked here (#53).
- `scripts/publish-packages.sh` goes through every non-private package in `packages/`.
- If the version in its `package.json` is already on npm, the package is skipped. The workflow doesn't fail.
- Otherwise the package is published.

To release a package, bump its version in `package.json` and merge to `main`.

## Authentication: npm trusted publishing
The workflow uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers): GitHub Actions proves its identity to npm with a short-lived OIDC token. **No npm token is stored in this repo.** npm removed classic tokens in November 2025, and publishing directly with granular access tokens is removed in January 2027.

Requirements (from npm's docs):
- npm CLI 11.5.1 or later, Node 22.14.0 or later. The workflow installs npm 11.
- The job has the `id-token: write` permission and runs on a GitHub-hosted runner.
- The package's `repository.url` must match this GitHub repository.
- Provenance is generated automatically, because the repo and the packages are public.

## Adding a new package (one-time setup)
npm can only link a trusted publisher to a package that already exists, so **the first version of a new package is published by hand**.

1. **Publish the first version from your machine**, from the repo root:
   - `npm login` (if needed)
   - `npm run build --workspace <package>`
   - `npm publish --workspace <package> --access public`
2. **Link the package to this workflow** on npmjs.com → the package → Settings → Trusted publishing → GitHub Actions:
   - Organization or user: `nicolasances`
   - Repository: `toto-ui`
   - Workflow filename: `publish.yml`
   - Environment: leave empty
   - **Allow direct `npm publish`.** Connections created after September 3, 2026 allow only stage publishing by default.

   All fields are case-sensitive, and npm doesn't check them when you save.
3. **Publish once through the workflow within 2 days**, or the connection expires and has to be recreated: bump the package's version and merge to `main`.
4. Recommended: in the package settings, set publishing access to "Require two-factor authentication and disallow tokens". This doesn't affect the workflow.

If a new package is merged to `main` before step 1, the workflow tries to publish it and fails, because it isn't linked to a trusted publisher yet.

## Moving an existing package here (e.g. `toto-react`)
Trusted publisher connections can't be edited. Delete the package's existing connection (or stop using its token), and create a new one for `nicolasances/toto-ui` and `publish.yml` as in step 2 above.
