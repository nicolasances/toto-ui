# Deploying

The app runs on Google Cloud Run, as a Docker image in Artifact Registry. GitHub Actions builds and deploys it:

| Workflow | Runs on a push to | Deploys with the GitHub environment |
|---|---|---|
| `release-dev.yml` | `feature/**`, `dev` | `dev` |
| `release-prod.yml` | `release/**`, `main` | `prod` |

Both call `deploy.yml`, which builds the image, pushes it as `<region>-docker.pkg.dev/<project>/<app>/<app>:<version>` and deploys the Cloud Run service `<app>`. The app name and version come from `package.json`: bump the version for each release, or the new image overwrites the old tag.

## One-time setup

1. **Google Cloud**, in each project (dev and prod):
   - an Artifact Registry Docker repository named after the app (the `name` in `package.json`), in `europe-west1`
   - a service account for the CI/CD, allowed to push to Artifact Registry and deploy to Cloud Run
   - a service account for the app to run as
   - the app's URL added to the authorized JavaScript origins of the Google OAuth client
2. **GitHub**, in the app's repo: two environments, `dev` and `prod`, each with:

   | Kind | Name | Value |
   |---|---|---|
   | Secret | `CICD_SERVICE_ACCOUNT` | The JSON key of the CI/CD service account. |
   | Secret | `GCP_PID` | The Google Cloud project ID. |
   | Secret | `SERVICE_ACCOUNT` | The email of the service account the app runs as. |
   | Variable | `AUTH_API_ENDPOINT` | The base URL of toto-ms-auth. |
   | Variable | `GOOGLE_CLIENT_ID` | The OAuth client ID. |

To deploy in another region, change `REGION` at the top of `deploy.yml`.

## Configuration

`NEXT_PUBLIC_*` values are inlined into the browser bundle when the image is built, so they are Docker build args (see `Dockerfile`), not Cloud Run variables. Anything passed this way can be read by anyone using the app: **never pass a secret as a `NEXT_PUBLIC_*` value.** A secret the app needs on the server goes in Cloud Run (`--set-secrets` with Secret Manager) and is read only in server code.

When you add an API to `config/endpoints.ts`, add its variable in three places: a build arg and `ENV` line in `Dockerfile`, a `--build-arg` in `deploy.yml`, and a variable in both GitHub environments.

## Build the image locally

```sh
docker build --build-arg AUTH_API_ENDPOINT=... --build-arg GOOGLE_CLIENT_ID=... -t my-app .
docker run -p 8080:8080 my-app
```
