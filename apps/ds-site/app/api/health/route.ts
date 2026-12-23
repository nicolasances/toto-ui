/**
 * Health check, used by the GKE readiness and liveness probes and by the load balancer health check (HealthCheckPolicy). See docs/06-docs-site.md.
 *
 * - It is public: no sign-in, so the probes can reach it.
 * - It calls nothing downstream: it says the Next.js server is up.
 *
 * @returns {Response} HTTP 200 with the JSON body { status: "ok" }
 */
export async function GET(): Promise<Response> {

    return Response.json({ status: 'ok' })
}
