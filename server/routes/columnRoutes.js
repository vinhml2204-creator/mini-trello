const express = require('express');
const router = express.Router();
const { createColumn, updateColumn, deleteColumn } = require('../controllers/columnController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createColumn);
router.put('/:id', updateColumn);
router.delete('/:id', deleteColumn);

module.exports = router;