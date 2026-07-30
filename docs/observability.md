# Observability & monitoring

**Status:** Documented target — **not yet instrumented** in production code.

## Current state

| Signal | Today |
|--------|--------|
| Frontend errors | `ErrorBoundary` component (UI only; no external sink) |
| API health | `GET /api/health` when Flask is running |
| Logs | `console.warn` for LME fallback; no structured logging |
| Traces / metrics | None |
| Uptime | GitHub Pages / Actions only |

## Goals (OpenTelemetry-oriented)

1. **Browser:** capture unhandled errors, route changes, LME fetch failures  
2. **API:** trace LME scrape + cache hits/misses; latency on `/api/lme/*`  
3. **Correlation:** `traceparent` from browser → API when backend is hosted  
4. **Export:** OTLP → chosen backend (Grafana Cloud, Honeycomb, etc.) **or** start with Sentry for errors only  

## Minimal first implementation (recommended order)

1. Wire `ErrorBoundary` + `window.onerror` / `unhandledrejection` to a sink (Sentry DSN via env)  
2. Add request timing logs on Flask routes (structured JSON)  
3. Optional: `@opentelemetry/sdk-trace-web` + fetch instrumentation once API is public  
4. Dashboard: Pages deploy status (Actions) + API uptime check  

## Environment (proposed)

```bash
# Frontend
VITE_SENTRY_DSN=
VITE_OTEL_ENDPOINT=

# Backend
OTEL_EXPORTER_OTLP_ENDPOINT=
OTEL_SERVICE_NAME=crucible-api
```

## What not to do yet

- Do not add heavy APM before the API is hosted  
- Do not log passwords, tokens, or full portfolio payloads  
- Do not claim “full OpenTelemetry” in marketing until exporters ship  

## Related

- Architecture: `docs/architecture.md`  
- Agent runbook: `AGENTS.md`  
