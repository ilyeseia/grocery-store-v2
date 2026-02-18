const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');

// Routes
router.get('/', ordersController.getOrders);
router.get('/:id', ordersController.getOrder);
router.post('/', ordersController.createOrder);

// Additional routes
router.get('/daily', async (req, res) => {
  // Get today's orders
  try {
    const client = require('../controllers/ordersController');
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const reqProxy = { query: { start_date: today, end_date: tomorrow } };
    await client.getOrders(reqProxy, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch daily orders' });
  }
});

module.exports = router;
