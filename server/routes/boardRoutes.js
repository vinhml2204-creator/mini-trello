const express = require('express');
const router = express.Router();
const {
  createBoard,
  getMyBoards,
  getBoardDetails,
  inviteMember,
  deleteBoard,
} = require('../controllers/boardController');
const { protect } = require('../middleware/authMiddleware');

// Tất cả route bên dưới đều bắt buộc đăng nhập
router.use(protect);

router.post('/', createBoard);
router.get('/', getMyBoards);
router.get('/:id', getBoardDetails);
router.post('/:id/members', inviteMember);
router.delete('/:id', deleteBoard);

module.exports = router;