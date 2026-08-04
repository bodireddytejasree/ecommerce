// routes/products.js
const express = require('express');
const store = require('../store');

const router = express.Router();

// GET /api/products  -> list all products (supports ?q=search)
router.get('/', (req, res) => {
  const { q } = req.query;
  const data = store.load();
  let products = data.products;

  if (q) {
    const needle = q.toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(needle));
  }

  res.json(products);
});

// GET /api/products/:id -> single product detail
router.get('/:id', (req, res) => {
  const data = store.load();
  const product = data.products.find((p) => p.id === parseInt(req.params.id, 10));

  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  res.json(product);
});

module.exports = router;
