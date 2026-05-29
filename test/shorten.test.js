const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('http');

let app;
let server;
const PORT = 3099;

before(async () => {
  app = require('../server');
  server = app.listen(PORT);
  await new Promise(r => setTimeout(r, 200));
});

after(() => {
  server.close();
});

function fetch(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, `http://localhost:${PORT}`);
    const req = http.request(url, {
      method: options.method || 'GET',
      headers: options.headers || {},
    }, (res) => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        resolve({ status: res.statusCode, headers: res.headers, body, json: () => JSON.parse(body) });
      });
    });
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

describe('URL Shortener', () => {
  describe('POST /shorten', () => {
    it('rejects missing url', async () => {
      const res = await fetch('/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.json().error);
    });

    it('rejects invalid url', async () => {
      const res = await fetch('/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'not-a-url' }),
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.json().error);
    });

    it('returns a code for a valid url', async () => {
      const res = await fetch('/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'https://example.com/test' }),
      });
      assert.strictEqual(res.status, 200);
      const data = res.json();
      assert.ok(data.code);
      assert.strictEqual(data.code.length, 6);
      assert.strictEqual(data.url, 'https://example.com/test');
    });
  });

  describe('GET /:code', () => {
    it('redirects for a known code', async () => {
      const create = await fetch('/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'https://example.com/redirect-test' }),
      });
      const { code } = create.json();

      const res = await fetch(`/${code}`);
      assert.strictEqual(res.status, 302);
      assert.strictEqual(res.headers.location, 'https://example.com/redirect-test');
    });

    it('returns 404 for unknown code', async () => {
      const res = await fetch('/nonexistent');
      assert.strictEqual(res.status, 404);
    });
  });
});