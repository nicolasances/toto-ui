# Toto Next.js app template

The starting point of a new Toto web app: Next.js, built on toto-design, with Google sign-in through toto-ms-auth, the side menu, a home page, a settings page, error pages, the PWA manifest, a health check, and deployment to Cloud Run and GKE.

## Start a new app

1. Copy this folder out of toto-ui, into the new app's repo:

   ```sh
   npx degit nicolasances/toto-ui/templates/next-app my-app
   cd my-app
   ```

2. Rename the placeholders:

   | Where | What |
   |---|---|
   | `package.json` | `name`: the app's package name. Reset `version` to `0.1.0`. |
   | `config/app.ts` | `APP_NAME`, `APP_SHORT_NAME`, `APP_DESCRIPTION`, `APP_VERSION`. |
   | `public/app-icon.svg` | The app's icon. |
   | `CLAUDE.md` | The first line: what the app is. |

3. Delete this file, then install and run:

   ```sh
   npm install
   cp .env.example .env.local   # then fill in the values
   npm run dev
   ```

   Commit the `package-lock.json` that `npm install` creates: the Docker build installs from it (`npm ci`).

4. Set up deployment: see `DEPLOY.md`. It has you rename the placeholders in `terraform/` and copy the files to toto-terra and toto-terra-gke. Then delete `terraform/`: the files live in those repos from then on.

## Keeping it working

The template is a workspace of toto-ui (`templates/*` in the root `package.json`). In toto-ui it builds against the current code of toto-design and toto-react, and CI builds, typechecks and tests it on every pull request. Copied out, the same `package.json` installs the published packages from npm.
