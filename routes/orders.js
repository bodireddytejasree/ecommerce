// routes/orders.js
const express = require('express');
const store = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders  (auth required)
// body: { items: [ { productId, quantity }, ... ] }
router.post('/', requireAuth, (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty — nothing to order.' });
  }

  const data = store.load();

  try {
    let total = 0;
    const resolvedItems = [];

    // Validate everything first, before changing any stock numbers.
    for (const item of items) {
      const product = data.products.find((p) => p.id === parseInt(item.productId, 10));
      if (!product) {
        throw new Error(`Product ${item.productId} does not exist.`);
      }
      const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
      if (product.stock < quantity) {
        throw new Error(`Not enough stock for "${product.name}" (only ${product.stock} left).`);
      }
      total += product.price * quantity;
      resolvedItems.push({ product, quantity });
    }

    const orderId = store.nextId(data, 'orders');
    const order = {
      id: orderId,
      user_id: req.user.id,
      total,
      status: 'placed',
      created_at: new Date().toISOString()
    };
    data.orders.push(order);

    for (const { product, quantity } of resolvedItems) {
      const itemId = store.nextId(data, 'orderItems');
      data.orderItems.push({
        id: itemId,
        order_id: orderId,
        product_id: product.id,
        quantity,
        price_at_purchase: product.price
      });
      product.stock -= quantity;
    }

    store.save(data);
    res.status(201).json({ orderId, total, status: 'placed' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/orders  (auth required) -> current user's order history
router.get('/', requireAuth, (req, res) => {
  const data = store.load();

  const orders = data.orders
    .filter((o) => o.user_id === req.user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const withItems = orders.map((order) => {
    const items = data.orderItems
      .filter((oi) => oi.order_id === order.id)
      .map((oi) => {
        const product = data.products.find((p) => p.id === oi.product_id);
        return {
          quantity: oi.quantity,
          price_at_purchase: oi.price_at_purchase,
          name: product ? product.name : 'Unknown product',
          image_url: product ? product.image_url : ''
        };
      });
    return { ...order, items };
  });

  res.json(withItems);
});

module.exports = router;
