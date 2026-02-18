const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');

// CRUD Routes
router.get('/', productsController.getProducts);
router.get('/:id', productsController.getProduct);
router.post('/', productsController.createProduct);
router.put('/:id', productsController.updateProduct);
router.delete('/:id', productsController.deleteProduct);

// Additional routes
router.get('/low-stock/notify', async (req, res) => {
  try {
    const result = await require('../controllers/productsController').getProducts(req, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch low stock products' });
  }
});

module.exports = router;
