# Hooks & plugins (Crucible product)

Guidance for AI agents and editors working on **this repo only**.

## Recommended agent setup

| Tool | Use for this repo |
|------|-------------------|
| **GitHub MCP / `gh`** | PRs, Actions, Pages status, pushes to `L-S-CAPITAL/crucible` |
| **Browser / DevTools** | Verify hash routes on Pages or `npm run dev` |
| **Node 20+ / npm** | Install, test, build |
| **Python 3** | Optional `backend/server.py` |

## Pre-push expectations (human or agent)

1. `npm test`
2. `npm run build` (or rely on CI after push)
3. Do not commit `.env`, `backend/data/`, or secrets
4. Do not reintroduce corrupted localStorage key strings

## Git hooks

No project-local Husky/pre-commit config is required yet. If added later:

- Prefer `lint-staged` + `vitest related` over full suite on every commit
- Keep hooks fast; full suite stays in CI

## Grok / editor plugins

Global Grok plugins (Chrome DevTools, Vercel, Firecrawl, etc.) are optional. For this product:

- Prefer **GitHub** integration over ad-hoc file API hacks
- Use **Pages URL** for visual verification after deploy
- Do not apply valet/industrial brand rules here

## CI hooks

`.github/workflows/deploy.yml` should:

1. Install deps  
2. Run tests  
3. Build with `PAGES_BASE=/crucible/`  
4. Deploy Pages artifact  

See workflow file for the source of truth.
