# Crucible skills (project)

Thin, repo-specific skills for agents working on **L-S-CAPITAL/crucible** only.

| Skill (planned) | When to use |
|-----------------|-------------|
| `tier-gates` | Changing plans, `ProtectedRoute`, dashboard switch, pricing IDs |
| `lme-backend` | Running/editing Flask LME API and `useLME` |
| `pages-deploy` | Vite `PAGES_BASE`, GitHub Actions Pages, 404 fallback |
| `auth-storage` | AuthContext, localStorage keys, password hashing tests |

## Conventions

1. Prefer editing GitHub `main` SSOT clone — not orphan local copies.
2. Keep tier IDs: `basic` \| `pro` \| `enterprise` \| `staff`.
3. Run `npm test` after auth/gate/calc changes.
4. See root `AGENTS.md` for commands and don’ts.

Full `SKILL.md` bodies can be added under this directory as needed; this index is the entry point.
