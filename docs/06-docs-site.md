# Docs site

A Next.js app in `apps/ds-site` for browsing the design system.

## Why not Storybook
Storybook gives a lot out of the box (props controls, docs pages, visual testing add-ons). But:

- it's a separate build system with its own config and upgrades
- it looks like Storybook, not like a Toto app
- stories would duplicate what the agent docs say, and the two would drift apart

The custom site renders the **same tokens JSON and component manifests that agents read**. Write once, and people and agents see the same thing.

## v1 pages
| Page | Content |
|------|---------|
| Home | What the design system is, getting started steps, links to the other pages, the `toto-design` version. |
| Tokens | Color swatches, type scale, spacing scale, radii, shadows. Generated from `tokens/*.json`. |
| Components | List of all components, with purpose. |
| Component | One page per component: live examples, props, variants, do's and don'ts. Generated from the manifest. |
| Layout | `AppShell` and the layout primitives, shown in a phone-sized frame. |
| Drift | Latest audit report for the Toto apps. |

The site is built with `toto-design` itself, so it's also a working example of the design system. Every page is framed by `AppShell`: a `SideMenu` sidebar on wide screens, and on narrow ones a header whose menu button opens the same `SideMenu` as an overlay. The navigation is generated from the manifests (`apps/ds-site/lib/siteNav.ts`). See [F04, section 8](features/F04-app-shell-and-layout.md#8-ds-site-built-on-appshell-23).

## Hosting
`ds-site` is deployed to Cloud Run and to GKE, in dev and prod, from one Docker image. It follows the `ape-ui` pattern (see `templates/next-app/DEPLOY.md`), adapted to the monorepo.

| Topic | Decision |
|---|---|
| Access | Public, no sign-in. The site calls no API, so there are no `NEXT_PUBLIC_*` build args. |
| Name | `ds-site` (from `apps/ds-site/package.json`) for the image, the Artifact Registry repo, the Cloud Run service and the GKE Deployment. |
| GKE hostname | `toto.design.dev.dr.<domain>` (dev), `toto.design.dr.<domain>` (prod). |
| Branches | `feature/**` and `dev` deploy to dev; `release/**` and `main` deploy to prod. |
| Image tag | `<version>-<short sha>`. |
| Health check | `GET /api/health` returns `{ "status": "ok" }`. |

**How it is built.** `apps/ds-site/Dockerfile` is built from the repo root (`docker build -f apps/ds-site/Dockerfile .`), because the site uses the workspace versions of `toto-design` and `toto-react`. It builds `toto-design`, `toto-react` and `ds-site` in that order, and runs Next's standalone server with `node apps/ds-site/server.js` on port 8080.

**Workflows.** `deploy-ds-site.yml` (reusable), `release-ds-site-dev.yml` and `release-ds-site-prod.yml`. They run only when something that ends up in the site changes: `apps/ds-site/`, `packages/toto-design/`, `packages/toto-react/`, `package.json`, `package-lock.json`, `.dockerignore` and the three workflows, excluding `**.md`. A change only in `templates/` or in the docs does not redeploy.

**Infrastructure.** [toto-terra#78](https://github.com/nicolasances/toto-terra/issues/78) and [toto-terra-gke#25](https://github.com/nicolasances/toto-terra-gke/issues/25).

### First deploy
1. Apply toto-terra, for dev and prod. Until then the workflows fail: the GitHub environments and their secrets do not exist.
2. Apply `cluster/` in toto-terra-gke.
3. Push to a `feature/**` branch (dev), and merge to `main` (prod). CI pushes the image and deploys to Cloud Run. "Deploy to GKE" fails, as expected: the Deployment does not exist yet.
4. Set `TF_VAR_ds_site_image_tag` to the pushed tags and apply `workloads/`.
5. Re-run the failed jobs.
