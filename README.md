# Crucible — Commodity Certainty for Construction

Crucible is a scenario-modeling and portfolio-management platform that helps Brisbane property developers hedge copper price exposure before subcontractors walk off site.

## What it does

- **Forecaster** — Quantify copper hedge savings vs. unhedged cost across apartment volume, LME spot prices, surge multipliers, carrying costs, and delay scenarios
- **Portfolio Dashboard** — Track locked positions, mark-to-market savings, and aggregate KPIs across developments
- **Physical Inventory** — Monitor LME warehouse stocks, cancelled warrant percentages, calendar spread signals, and carrying-charge coverage
- **LME Forward Curve Docs** — Reference library on contango/backwardation mechanics, prompt-date hedging, roll-timing thresholds, and IFRS 9 audit trail standards
- **Pricing** — Tiered subscription plans (Starter, Professional, Enterprise)

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | React 19 |
| Build | Vite 8 |
| Routing | React Router 7 (HashRouter) |
| Icons | Lucide React |
| Styling | CSS Modules / global CSS |
| CI/CD | GitHub Actions → Pages, Vercel |
| Package manager | npm |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # Production build → dist/
npm run preview    # Preview production build
npm run lint       # ESLint
```

## Environment

Copy `.env.example` to `.env` and set values:

```bash
cp .env.example .env
```

Required variables are documented in `.env.example`.

## Project structure

```
src/
├── components/      # Reusable UI (Navbar, Footer, MetricCard, SliderInput, etc.)
├── context/         # AuthContext (authentication state)
├── data/            # Static data: offerings, inventory model, subscription tiers
├── pages/           # Route-level page components
├── styles/          # Shared CSS variables
├── utils/           # Calculations, carrying charge, formatters, sample data
├── App.jsx          # Route definitions + layout shells
└── main.jsx         # Entry point
```

## Deployment

### GitHub Pages
Pushes to `main` trigger GitHub Actions → deploy to Pages. The `base` path in `vite.config.js` is controlled by `PAGES_BASE` env var.

### Vercel
Configured via `vercel.json`. Connect the repo to Vercel for zero-config deploy.

## Roadmap

- [ ] Real authentication (Supabase / Auth0 / Clerk)
- [ ] Live LME copper price feed
- [ ] Backend API for project persistence
- [ ] Multi-user workspaces
- [ ] Email alerts for price threshold breaches
- [ ] Mobile app

## License

Private — all rights reserved.
