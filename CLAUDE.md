# QA Gate Demo — URL Shortener MVP

Tiny Express app: `POST /shorten {url}` → `{code}`, `GET /:code` → 302 redirect.

## Run

```
npm install
npm start
```

## Test

```
npm test
```

## Conventions

- **`server.js`** — load env, mount routers, listen. ≤300 lines, no business logic.
- **`routes/`** — one `express.Router()` per endpoint group.
- Inline comments explain WHY, never WHAT.
- No database — in-memory Map for MVP.