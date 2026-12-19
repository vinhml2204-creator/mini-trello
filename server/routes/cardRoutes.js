const express = require('express');
const router = express.Router();
const {
  createCard,
  updateCard,
  moveCard,
  addComment,
  deleteCard,
} = require('../controllers/cardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createCard);
router.put('/move', moveCard); // Đặt trước /:id để tránh bị nhầm "move" là id
router.put('/:id', updateCard);
router.post('/:id/comments', addComment);
router.delete('/:id', deleteCard);

module.exports = router;