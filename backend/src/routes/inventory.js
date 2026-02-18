const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

// Routes
router.get('/', inventoryController.getInventory);
router.get('/low-stock', inventoryController.getLowStockProducts);
router.get('/expiring', inventoryController.getExpiringProducts);
router.put('/:id', inventoryController.updateStock);

module.exports = router;
