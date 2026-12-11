# Developing

## Setup
From the repo root, one command installs all workspaces:

```
npm install
npm run build
```

## Changing `toto-react` or `toto-design`
Develop and check changes in `ds-site` (`apps/ds-site`). It is in the same npm workspace, so it uses the packages directly. There is nothing to link.

- Rebuild a package: `npm run build:ws toto-react`.
- Run `npm run typecheck` and `npm test` from the root before pushing. Pull request CI runs them across all workspaces.

## Checking a change in a real app
Apps never point at a checkout of this repo. They always install published versions.

1. Bump the package version and merge to `main`. The `Publish` workflow publishes it (see [publishing](publishing.md)).
2. Install that version from npm in the app.
