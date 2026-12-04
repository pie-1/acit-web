const express = require('express');
const router = express.Router();
const { getFinance, createFinance, deleteFinance } = require('../controllers/financeController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, admin, getFinance)
  .post(protect, admin, createFinance);

router.route('/:id')
  .delete(protect, admin, deleteFinance);

module.exports = router;