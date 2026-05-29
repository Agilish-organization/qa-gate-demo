const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");

// We import the app to start it — server.js calls listen but we override PORT
process.env.PORT = "0"; // random available port

let server;
let baseUrl;

before(() => {
  // We need the app without the listen call from server.js to avoid double-listen.
  // Instead, create a fresh instance inline.
  const express = require("express");
  const { shortenRouter, redirectHandler } = require("../routes/shorten");
  const app = express();
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use("/shorten", shortenRouter);
  app.get("/:code", redirectHandler);

  return new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(() => {
  if (server) server.close();
});

describe("URL Shortener", () => {
  it("POST /shorten — returns 400 for missing url", async () => {
    const resp = await fetch(`${baseUrl}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(resp.status, 400);
    const body = await resp.json();
    assert.equal(body.error, "url is required");
  });

  it("POST /shorten — returns 400 for invalid url", async () => {
    const resp = await fetch(`${baseUrl}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "not a url" }),
    });
    assert.equal(resp.status, 400);
    const body = await resp.json();
    assert.equal(body.error, "invalid url");
  });

  it("POST /shorten — returns 201 with code for valid url", async () => {
    const resp = await fetch(`${baseUrl}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/long-url" }),
    });
    assert.equal(resp.status, 201);
    const body = await resp.json();
    assert.ok(body.code);
    assert.match(body.code, /^[A-Za-z0-9_-]{6}$/);
  });

  it("POST /shorten — auto-prepends https:// for bare domains", async () => {
    const resp = await fetch(`${baseUrl}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "example.com" }),
    });
    assert.equal(resp.status, 201);
    const body = await resp.json();
    assert.equal(body.url, "https://example.com");
  });

  it("GET /:code — 302 redirects to the stored url", async () => {
    // First create a short link
    const post = await fetch(`${baseUrl}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/redirect-test" }),
    });
    const { code } = await post.json();

    // Follow the redirect
    const resp = await fetch(`${baseUrl}/${code}`, { redirect: "manual" });
    assert.equal(resp.status, 302);
    assert.equal(resp.headers.get("location"), "https://example.com/redirect-test");
  });

  it("GET /:code — returns 404 for unknown code", async () => {
    const resp = await fetch(`${baseUrl}/NONEXIST`);
    assert.equal(resp.status, 404);
    const body = await resp.json();
    assert.equal(body.error, "short code not found");
  });
});