const { Router } = require('express');
const crypto = require('crypto');

const router = Router();

// In-memory store: code → url
const store = new Map();

function generateCode(length = 6) {
  return crypto.randomBytes(length).toString('base64url').slice(0, length);
}

function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// POST /shorten — accept a URL, return a short code
router.post('/shorten', (req, res) => {
  const { url } = req.body;

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'Invalid URL. Provide a valid http/https URL.' });
  }

  const code = generateCode();
  store.set(code, url);

  res.json({ code, url });
});

// GET /:code — 302 redirect to original URL
router.get('/:code', (req, res) => {
  const { code } = req.params;
  const url = store.get(code);

  if (!url) {
    return res.status(404).json({ error: 'Short code not found.' });
  }

  res.redirect(302, url);
});

module.exports = router;