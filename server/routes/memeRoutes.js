const express = require('express');
const router = express.Router();
const { getMemes, createMeme, updateMeme, toggleUpvote, deleteMeme } = require('../controllers/memeController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getMemes)
  .post(protect, createMeme);

router.route('/:id')
  .put(protect, admin, updateMeme)
  .delete(protect, admin, deleteMeme);

router.post('/:id/upvote', protect, toggleUpvote);

module.exports = router;