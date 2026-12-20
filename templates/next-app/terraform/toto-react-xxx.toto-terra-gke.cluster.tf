# ###############################################################
# ###############################################################
# COPY THIS FILE TO toto-terra-gke, in the cluster/ folder
# (renamed to <name of the app>-hostname.tf)
#
# The app is served on "/" of its own hostname, not on a path of the api
# hostname: xxx.dev.dr.<domain> (dev) and xxx.dr.<domain> (prod).
# This file creates the hostname: DNS record, managed certificate and its
# entry in the Gateway's certificate map. The same as the suppie and money
# blocks of cluster/edge.tf.
#
# Replace xxx with the app's subdomain (e.g. money) and toto-react-xxx
# with the app's name. The workloads file reads the output at the end.
# Apply cluster/ before workloads/: see DEPLOY.md in the app.
# ###############################################################
# ###############################################################

locals {
    # toto-react-xxx (workloads/toto-react-xxx.tf)
    xxx_hostnames = {
        dev = format("xxx.dev.%s", local.subdomain)
        prod = format("xxx.%s", local.subdomain)
    }
}
resource "google_dns_record_set" "xxx-hostname" {
    for_each = local.xxx_hostnames

    managed_zone = google_dns_managed_zone.domain-zone.name
    name = format("%s.", each.value)
    type = "A"
    ttl = 300
    rrdatas = [google_compute_global_address.gateway-ip.address]
}
resource "google_certificate_manager_dns_authorization" "xxx-hostname" {
    for_each = local.xxx_hostnames

    name = format("%s-xxx-hostname-dns-auth", each.key)
    domain = each.value
    depends_on = [google_project_service.certificatemanager-api]
}
resource "google_dns_record_set" "xxx-hostname-dns-auth" {
    for_each = local.xxx_hostnames

    managed_zone = google_dns_managed_zone.domain-zone.name
    name = google_certificate_manager_dns_authorization.xxx-hostname[each.key].dns_resource_record[0].name
    type = google_certificate_manager_dns_authorization.xxx-hostname[each.key].dns_resource_record[0].type
    ttl = 300
    rrdatas = [google_certificate_manager_dns_authorization.xxx-hostname[each.key].dns_resource_record[0].data]
}
# Separate certificate on purpose: changing the domains of gateway-cert would replace it,
# and the api hostnames would lose HTTPS until the new one is ACTIVE
resource "google_certificate_manager_certificate" "xxx-cert" {
    name = "gke-xxx-cert"
    managed {
        domains = values(local.xxx_hostnames)
        dns_authorizations = [for auth in google_certificate_manager_dns_authorization.xxx-hostname : auth.id]
    }
}
# The Gateway's https listener has no hostname filter: the cert map picks this certificate by SNI
resource "google_certificate_manager_certificate_map_entry" "xxx-hostname" {
    for_each = local.xxx_hostnames

    name = format("%s-xxx-hostname", each.key)
    map = google_certificate_manager_certificate_map.gateway-certmap.name
    hostname = each.value
    certificates = [google_certificate_manager_certificate.xxx-cert.id]
}

# Read by workloads/toto-react-xxx.tf (remote state), for the HTTPRoute's hostnames
output "xxx_hostnames" {
    value = local.xxx_hostnames
}
