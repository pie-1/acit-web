const express = require('express');
const router = express.Router();
const { generateKey, getKeys, revokeKey } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/keys')
  .get(protect, admin, getKeys)
  .post(protect, admin, generateKey);

router.route('/keys/:id')
  .delete(protect, admin, revokeKey);

module.exports = router;