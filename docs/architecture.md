# Crucible architecture

Primary product: **L-S-CAPITAL/crucible**  
Live: https://l-s-capital.github.io/crucible/

## System context

```text
Browser SPA (HashRouter)
  ├── Marketing shell (landing, login, register)
  └── Workspace shell (dashboard, forecaster, inventory, docs, pricing)
        │
        ├─ AuthContext (localStorage)
        ├─ Domain utils (hedge calc, carry formula, mock inventory)
        └─ optional fetch → Flask API (LME + portfolio JSON)
                              │
GitHub Actions ──► GitHub Pages (static dist only)
```

## Frontend

- **Entry:** `src/main.jsx` → `HashRouter` + `AuthProvider` + `App`
- **Routing / gates:** `src/App.jsx`
  - `DashboardRouter` selects Basic / Pro / Enterprise / Staff dashboard by `user.plan`
  - `ProtectedRoute` enforces minimum tier (`basic` < `pro` < `enterprise` < `staff`)
- **Styling:** global CSS variables (`src/index.css`, `src/styles/shared.css`) — no CSS-in-JS framework
- **Build:** Vite; `base` from `PAGES_BASE` for Pages subdirectory deploy

## Auth model (current)

Demo-grade only:

1. Register stores salted SHA-256 hash in `localStorage` (`crucible_auth_users`)
2. Login verifies hash or falls back to demo session by email
3. Session in `crucible_auth_user`
4. `normalizePlan()` maps legacy `starter` / `professional` → `basic` / `pro`

Not suitable as a production multi-tenant identity system.

## Backend (optional)

`backend/server.py` (Flask):

| Endpoint | Purpose |
|----------|---------|
| `GET /api/health` | Liveness |
| `GET /api/lme/latest` | Latest copper snapshot |
| `GET /api/lme/daily` | Daily series |
| `GET /api/lme/monthly` | Monthly averages |
| `GET/PUT /api/portfolio/:user_id` | File-backed portfolio (unauthenticated) |

Client: `src/utils/api.js`, hook `src/hooks/useLME.js` (5-minute poll, soft-fallback if down).

**Deploy gap:** Pages serves only static files. Live LME on production requires a hosted API + `VITE_API_URL`.

## Data / domain

| Module | Role |
|--------|------|
| `utils/calculations.js` | Hedge scenario economics |
| `utils/carryingCharge.js` | LME carry formula |
| `data/inventory.js` | Simulated warehouse stocks |
| `data/subscriptionTiers.js` | Pricing cards |
| `utils/sampleData.js` | Sample projects + `crucible_projects` storage |

## Deploy topology

| Target | Base path | Notes |
|--------|-----------|--------|
| GitHub Pages | `/crucible/` | CI sets `PAGES_BASE`; HashRouter avoids server rewrites |
| Vercel | `/` | `vercel.json` |
| Local | `/` | `npm run dev` |

## Trust boundaries

| Trust | Reality today |
|-------|----------------|
| Passwords | Hashed in browser; still client-controlled |
| Portfolio API | No auth on PUT |
| LME prices | Scrape + cache; may fail → UI fallback |
| Tier gates | Client-side only; bypassable |

## Related docs

- Root `AGENTS.md` — agent runbook
- `docs/observability.md` — monitoring (planned / stub)
- `docs/hooks-and-plugins.md` — agent tooling (planned / stub)
- `docs/skills/README.md` — project skills index (planned / stub)
