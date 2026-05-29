const { Router } = require("express");
const crypto = require("crypto");

const router = Router();

// ---------- In-memory store ----------
const store = new Map();

// ---------- POST /shorten ----------
router.post("/", (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "url is required" });
  }

  let normalized;
  try {
    // Accept URLs without a scheme by prepending https://
    normalized = url.startsWith("http://") || url.startsWith("https://")
      ? url
      : `https://${url}`;
    new URL(normalized);
  } catch {
    return res.status(400).json({ error: "invalid url" });
  }

  // Check for existing entry to avoid duplicates
  for (const [code, stored] of store) {
    if (stored === normalized) {
      return res.json({ code, url: normalized });
    }
  }

  const code = crypto.randomBytes(4).toString("base64url").slice(0, 6);
  store.set(code, normalized);

  res.status(201).json({ code, url: normalized });
});

// ---------- GET /:code (redirect) ----------
function redirectHandler(req, res) {
  const { code } = req.params;
  const target = store.get(code);

  if (!target) {
    return res.status(404).json({ error: "short code not found" });
  }

  res.redirect(302, target);
}

module.exports = { shortenRouter: router, redirectHandler };