# URL Shortener MVP — Scope Creep Audit

**Date**: 2025-07-16  
**Auditor**: Tenant Engineering (task #4)  
**Baseline**: `mvp/task-1` (5 tests passing, 127 lines of app code)

---

## Verdict: **No scope creep. Opposite problem — under-built.**

The MVP is as lean as possible. Every line and file has a clear purpose. Nothing here needs cutting.

---

## Inventory

| File | Lines | Purpose | Verdict |
|---|---|---|---|
| `server.js` | 20 | Entry point, env, mount router, static, listen | **Keep** — bare minimum |
| `routes/shorten.js` | 46 | POST /shorten + GET /:code, in-memory Map | **Keep** — core logic |
| `public/index.html` | ~80 | Minimal form + fetch to shorten URLs | **Keep** — no UI framework, no CSS lib |
| `test/shorten.test.js` | 76 | 5 smoke tests (all pass) | **Keep** — required for quality |
| `package.json` | 14 | express + dotenv, `node --test` | **Keep** — 2 deps total |
| `.env.example` | 1 | `PORT=3000` | **Keep** |
| `.gitignore` | 2 | `node_modules/`, `.env` | **Keep** |
| `CLAUDE.md` | 22 | Conventions doc | **Keep** |

---

## Scope Creep Check (all clear)

| Thing commonly over-built | Status |
|---|---|
| Database (Postgres, Redis) | **None** — in-memory Map, correct for MVP |
| Auth / API keys | **None** |
| Rate limiting | **None** |
| User accounts | **None** |
| Admin dashboard | **None** |
| Custom domains / slugs | **None** |
| QR code generation | **None** |
| Link expiration | **None** |
| Click tracking / analytics | **None** — this is a GAP, see below |
| Unused npm deps | **None** — only express + dotenv |
| Future-proofing abstractions | **None** — single file router, no middleware stack |
| Multiple route files | **None** — one router for the whole feature |
| CSS framework / JS framework | **None** — plain HTML + `fetch()` |

---

## Gap: Analytics Missing

The directive says MVP = "basic URL shortening + analytics." The analytics half is entirely absent. No click counting, no referrer tracking, no `/stats/:code` endpoint.

**This is not scope creep — it's under-delivery.** Analytics is in-spec for the MVP and needs to be added.

---

## Recommendations

1. **Cut nothing.** There is nothing to cut.
2. **Add analytics** (next task): a hit counter per code, with a `GET /stats/:code` endpoint returning `{ code, url, hits, createdAt }`. This is the missing half of the spec.
3. **Keep the in-memory store** until the first real user signs up. 10% engineering allocation means don't provision Postgres until there's traction.
4. **After analytics ships, deploy and validate** — no further features until someone asks for them.

---

## Engineering Allocation Check

At 127 lines of app code, with 5 passing tests, and zero unused dependencies: this MVP is consuming well under 10% of engineering capacity. No cuts needed.