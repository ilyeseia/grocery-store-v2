const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');

// Routes
router.get('/daily', reportsController.getDailyReport);
router.get('/range', reportsController.getRangeReport);

module.exports = router;
