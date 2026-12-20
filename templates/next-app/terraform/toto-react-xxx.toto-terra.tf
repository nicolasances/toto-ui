# ###############################################################
# ###############################################################
# COPY THIS FILE TO toto-terra (renamed to <name of the app>.tf)
#
# It creates, in each toto GCP project (applied once per environment),
# what the app needs to be built and deployed by its GitHub workflows:
# the Artifact Registry repository, read by the GKE nodes, and the GitHub
# environment (dev or prod) with all its secrets and variables.
# Section 3 adds what the Cloud Run deployment needs: remove it if the
# app is not deployed on Cloud Run.
#
# toto-react-xxx is the app's name: the "name" in its package.json. The
# workflows name the image, the Cloud Run service and the GKE Deployment
# after it. Set the app's GitHub repository in the locals below.
#
# Uses the toto-terra variables gke_project_id, gke_api_hostname,
# gke_cluster_name, gke_cluster_location and web_google_client_id.
# See DEPLOY.md in the app for the order in which to apply the files.
# ###############################################################
# ###############################################################

locals {
    # The app's GitHub repository (it may differ from the app's name)
    toto_react_xxx_repo = "toto-react-xxx"
}

# ---------------------------------------------------------------
# 1. Artifact Repository
# ---------------------------------------------------------------
resource "google_artifact_registry_repository" "toto-react-xxx-registry" {
    location = var.gcp_region
    repository_id = "toto-react-xxx"
    format = "DOCKER"
    description = "Toto React XXX Artifact Registry"
    labels = {
        "created_by" = "terraform"
        "project" = var.gcp_pid
    }

    # KEEP takes precedence over DELETE: the 10 most recent versions are never deleted,
    # so the image running on GKE (deployed by CI) and a few rollback targets always stay available.
    cleanup_policy_dry_run = false
    cleanup_policies {
        id     = "keep-recent-versions"
        action = "KEEP"
        most_recent_versions {
            keep_count = 10
        }
    }
    cleanup_policies {
        id     = "delete-old"
        action = "DELETE"
        condition {
            tag_state  = "ANY"
            older_than = "604800s"  # 7 days
        }
    }
}

# The GKE nodes (service account gke-nodes of the GKE project) pull the images of this repository
resource "google_artifact_registry_repository_iam_member" "toto-react-xxx-registry-gke-reader" {
    project = google_artifact_registry_repository.toto-react-xxx-registry.project
    location = google_artifact_registry_repository.toto-react-xxx-registry.location
    repository = google_artifact_registry_repository.toto-react-xxx-registry.name
    role = "roles/artifactregistry.reader"
    member = format("serviceAccount:gke-nodes@%s.iam.gserviceaccount.com", var.gke_project_id)
}

# ---------------------------------------------------------------
# 2. Github environment, secrets & variables (used by .github/workflows/deploy.yml)
# The environment is named after var.toto_environment (dev or prod), as in release-dev.yml and release-prod.yml.
# ---------------------------------------------------------------
resource "github_repository_environment" "toto-react-xxx-github-environment" {
    repository = local.toto_react_xxx_repo
    environment = var.toto_environment
}
resource "github_actions_environment_secret" "toto-react-xxx-secret-cicdsakey" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    secret_name = "CICD_SERVICE_ACCOUNT"
    plaintext_value = jsonencode(jsondecode(base64decode(google_service_account_key.toto-cicd-sa-key.private_key)))
}
resource "github_actions_environment_secret" "toto-react-xxx-secret-gcppid" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    secret_name = "GCP_PID"
    plaintext_value = var.gcp_pid
}

# Build args of the image: they end up in the browser bundle (NEXT_PUBLIC_*), so they are variables, not secrets.
# Add one per API the app calls (see "Configuration" in DEPLOY.md).
resource "github_actions_environment_variable" "toto-react-xxx-var-auth-endpoint" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    variable_name = "AUTH_API_ENDPOINT"
    # toto-ms-auth runs on GKE
    value = format("https://%s/auth", var.gke_api_hostname)
}
resource "github_actions_environment_variable" "toto-react-xxx-var-google-client-id" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    variable_name = "GOOGLE_CLIENT_ID"
    value = var.web_google_client_id
}

# The GKE cluster the pipeline deploys to (kubectl set image), and the namespace of this environment (dev or prod)
resource "github_actions_environment_variable" "toto-react-xxx-var-gke-project-id" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    variable_name = "GKE_PROJECT_ID"
    value = var.gke_project_id
}
resource "github_actions_environment_variable" "toto-react-xxx-var-gke-cluster-name" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    variable_name = "GKE_CLUSTER_NAME"
    value = var.gke_cluster_name
}
resource "github_actions_environment_variable" "toto-react-xxx-var-gke-cluster-location" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    variable_name = "GKE_CLUSTER_LOCATION"
    value = var.gke_cluster_location
}
resource "github_actions_environment_variable" "toto-react-xxx-var-gke-namespace" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    variable_name = "GKE_NAMESPACE"
    value = var.toto_environment
}

# ---------------------------------------------------------------
# 3. Cloud Run
# REMOVE THIS SECTION IF THE APP IS NOT DEPLOYED ON CLOUD RUN
# (and the "Deploy to Cloud Run" step of deploy.yml)
# ---------------------------------------------------------------
# The service account the Cloud Run service runs as. It has no roles: the app calls Google APIs only through its backends.
# account_id: 6 to 30 characters, shorten it if the app's name is longer.
resource "google_service_account" "toto-react-xxx-service-account" {
    account_id = "toto-react-xxx"
    display_name = "Toto React XXX Service Account"
}
resource "github_actions_environment_secret" "toto-react-xxx-secret-service-account" {
    repository = local.toto_react_xxx_repo
    environment = github_repository_environment.toto-react-xxx-github-environment.environment
    secret_name = "SERVICE_ACCOUNT"
    plaintext_value = google_service_account.toto-react-xxx-service-account.email
}
