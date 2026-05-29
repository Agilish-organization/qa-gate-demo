require('dotenv').config();
const express = require('express');
const shortenRouter = require('./routes/shorten');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/', shortenRouter);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`URL shortener running on port ${PORT}`);
  });
}

module.exports = app;