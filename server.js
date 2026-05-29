const express = require("express");
const { shortenRouter, redirectHandler } = require("./routes/shorten");
const { readFileSync } = require("fs");
const { join } = require("path");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/shorten", shortenRouter);

// Serve the HTML page at root
app.get("/", (_req, res) => {
  const html = readFileSync(join(__dirname, "public", "index.html"), "utf-8");
  res.type("html").send(html);
});

// Redirect catch-all — must be last route
app.get("/:code", redirectHandler);

app.listen(PORT, () => {
  console.log(`Shortener listening on http://localhost:${PORT}`);
});

module.exports = app;