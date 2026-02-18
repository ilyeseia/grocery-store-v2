const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categoriesController');

// Routes
router.get('/', categoriesController.getCategories);
router.post('/', categoriesController.createCategory);
router.delete('/:id', categoriesController.deleteCategory);

module.exports = router;
