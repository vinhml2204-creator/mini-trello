const Column = require('../models/Column');
const Board = require('../models/Board');
const Card = require('../models/Card');

// POST /api/columns - Tạo cột mới trong bảng
const createColumn = async (req, res) => {
  try {
    const { boardId, title } = req.body;
    if (!boardId || !title) {
      return res.status(400).json({ message: 'Thiếu boardId hoặc tên cột' });
    }

    const column = await Column.create({ boardId, title, cardOrder: [] });

    await Board.findByIdAndUpdate(boardId, {
      $push: { columnOrder: column._id },
    });

    res.status(201).json(column);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo cột', error: error.message });
  }
};

// PUT /api/columns/:id - Đổi tên cột
const updateColumn = async (req, res) => {
  try {
    const column = await Column.findByIdAndUpdate(
      req.params.id,
      { title: req.body.title },
      { new: true }
    );
    if (!column) return res.status(404).json({ message: 'Không tìm thấy cột' });
    res.json(column);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật cột', error: error.message });
  }
};

// DELETE /api/columns/:id - Xóa cột và toàn bộ thẻ bên trong
const deleteColumn = async (req, res) => {
  try {
    const column = await Column.findById(req.params.id);
    if (!column) return res.status(404).json({ message: 'Không tìm thấy cột' });

    await Card.deleteMany({ columnId: column._id });
    await Board.findByIdAndUpdate(column.boardId, {
      $pull: { columnOrder: column._id },
    });
    await column.deleteOne();

    res.json({ message: 'Đã xóa cột thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa cột', error: error.message });
  }
};

module.exports = { createColumn, updateColumn, deleteColumn };