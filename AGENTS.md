# Crucible — agent notes

**SSOT:** https://github.com/L-S-CAPITAL/crucible  
**Live:** https://l-s-capital.github.io/crucible/  
**Product:** Copper hedging / portfolio scenario app for Brisbane construction developers.

Do not confuse with other local folders or repos that share the name “Crucible” — this directory is the primary product.

---

## Stack

| Layer | Choice |
|-------|--------|
| UI | React 19, Vite 8, HashRouter (react-router-dom 7) |
| Icons | lucide-react |
| Auth | Client-only `AuthContext` + localStorage (demo-grade, not production IdP) |
| API (optional) | Flask backend in `backend/` (LME scrape + JSON portfolio) |
| Deploy | GitHub Actions → GitHub Pages (`PAGES_BASE=/crucible/`) |
| Tests | Vitest + Testing Library |

---

## Commands

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production → dist/
npm run test         # vitest run
npm run lint

# Optional LME API
cd backend && pip install -r requirements.txt && python server.py
# listens on :5001 — set VITE_API_URL=http://localhost:5001/api
```

Copy `.env.example` → `.env` as needed.

---

## Canonical tier IDs

Use these IDs everywhere (pricing, register, auth, gates):

| ID | Label | Price |
|----|-------|-------|
| `basic` | Basic | A$999/mo |
| `pro` | Pro | A$2,500/mo |
| `enterprise` | Enterprise | Enquire |
| `staff` | Staff (internal demo) | — |

**Aliases** (normalized by `normalizePlan()`): `starter` → `basic`, `professional` → `pro`.

Pro+ features: `/forecaster`, `/inventory`, `/docs/lme-forward-curve`.

Demo emails (any password ≥ 6 chars if not registered):  
`basic@crucible.dev`, `pro@crucible.dev`, `enterprise@crucible.dev`, `staff@crucible.dev`.

---

## Routes (hash)

| Path | Access |
|------|--------|
| `/#/` | Public landing |
| `/#/estimator` | Public copper cost-exposure estimator (no account; caller-supplied figures only) |
| `/#/login`, `/#/register` | Public |
| `/#/dashboard` | Auth; UI by plan |
| `/#/forecaster` | Pro+ |
| `/#/inventory` | Pro+ |
| `/#/docs/lme-forward-curve` | Pro+ |
| `/#/pricing` | Public (in app shell) |

---

## localStorage keys

| Key | Purpose |
|-----|---------|
| `crucible_auth_user` | Session user |
| `crucible_auth_users` | Registered users (hashed passwords) |
| `crucible_projects` | Portfolio projects |
| `crucible_cost_exposure` | Public estimator draft (this browser only; not an account) |

Do not reintroduce truncated keys.

---

## Deploy notes

- Pages builds with `PAGES_BASE=/crucible/` (see `.github/workflows/deploy.yml`).
- Static SPA only on Pages — Flask is **not** deployed there.
- Vercel: `vercel.json` expects root base `/`.

---

## Do / don’t

- **Do** keep tier IDs aligned with `subscriptionTiers.js`.
- **Do** run `npm test` before pushing gate/auth changes.
- **Don’t** treat client-side auth as production security.
- **Don’t** leave `PUT /api/portfolio/:user_id` open without auth on a public host.
- **Don’t** upgrade React/router majors without an explicit ask.

---

## Layout of `src/`

```
src/
  components/   # Navbar, Sidebar, charts, etc.
  context/      # AuthContext
  data/         # tiers, inventory model, offerings
  hooks/        # useLME
  pages/        # route screens
  styles/       # shared CSS variables
  test/         # vitest
  utils/        # calculations, api, formatters
```
