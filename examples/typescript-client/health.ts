/**
 * Typed health probe for a FastAPI / stx.App backend.
 *
 * The shape mirrors `stx.types.HealthPayload` (GET /healthz). For your own
 * FastAPI routes, generate types from OpenAPI instead of hand-writing them:
 *
 *   npx openapi-typescript http://localhost:8501/openapi.json -o api.d.ts
 */

export type HealthPayload = {
  status: "ok"
  service: "streamlit-stx"
  version: string
  streamlit: string
  uptime_seconds: number
}

export async function fetchHealth(
  baseUrl = "",
  fetchImpl: typeof fetch = fetch,
): Promise<HealthPayload> {
  const response = await fetchImpl(`${baseUrl}/healthz`, {
    headers: { Accept: "application/json" },
  })
  if (!response.ok) {
    throw new Error(`GET /healthz failed with HTTP ${response.status}`)
  }
  return (await response.json()) as HealthPayload
}
