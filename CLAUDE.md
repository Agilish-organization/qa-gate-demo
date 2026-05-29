# qa-gate-demo — URL Shortener MVP

Express app: POST /shorten {url} → {code} (in-memory store); GET /:code → 302 redirect.

## Run

```bash
cp .env.example .env
npm install
npm start      # listens on PORT (default 3000)
npm test       # runs node --test
```

## Structure

- `server.js` — entry point (loads env, mounts routers, serves static)
- `routes/shorten.js` — POST /shorten + GET /:code (in-memory Map)
- `public/index.html` — minimal UI to submit a URL
- `test/shorten.test.js` — smoke tests

## Conventions

- Keep server.js under 300 lines
- Routes in routes/<name>.js using express.Router()
- Inline comments only for WHY, not what
- No DDL — in-memory store, no DB