const Card = require('../models/Card');
const Column = require('../models/Column');

// POST /api/cards - Tạo thẻ công việc mới
const createCard = async (req, res) => {
  try {
    const { boardId, columnId, title, description, priority, dueDate } = req.body;
    if (!boardId || !columnId || !title) {
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });
    }

    const card = await Card.create({
      boardId,
      columnId,
      title,
      description: description || '',
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });

    await Column.findByIdAndUpdate(columnId, {
      $push: { cardOrder: card._id },
    });

    res.status(201).json(card);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo thẻ', error: error.message });
  }
};

// PUT /api/cards/:id - Cập nhật nội dung thẻ
const updateCard = async (req, res) => {
  try {
    const card = await Card.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignees', 'name email')
      .populate('comments.userId', 'name email');

    if (!card) return res.status(404).json({ message: 'Không tìm thấy thẻ' });
    res.json(card);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật thẻ', error: error.message });
  }
};

// PUT /api/cards/move - Xử lý kéo-thả thẻ (cùng cột hoặc khác cột)
const moveCard = async (req, res) => {
  try {
    const { cardId, sourceColumnId, destColumnId, newIndex } = req.body;

    const sourceCol = await Column.findById(sourceColumnId);
    if (!sourceCol) return res.status(404).json({ message: 'Không tìm thấy cột nguồn' });

    // Xóa cardId khỏi cột nguồn
    sourceCol.cardOrder = sourceCol.cardOrder.filter((id) => id.toString() !== cardId);

    if (sourceColumnId === destColumnId) {
      // Kéo thả trong cùng 1 cột
      sourceCol.cardOrder.splice(newIndex, 0, cardId);
      await sourceCol.save();
    } else {
      // Kéo thả sang cột khác
      await sourceCol.save();

      const destCol = await Column.findById(destColumnId);
      if (!destCol) return res.status(404).json({ message: 'Không tìm thấy cột đích' });

      destCol.cardOrder.splice(newIndex, 0, cardId);
      await destCol.save();

      await Card.findByIdAndUpdate(cardId, { columnId: destColumnId });
    }

    res.json({ message: 'Di chuyển thẻ thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi di chuyển thẻ', error: error.message });
  }
};

// POST /api/cards/:id/comments - Thêm bình luận vào thẻ
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Nội dung bình luận không được trống' });

    const card = await Card.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { userId: req.user.id, text } } },
      { new: true }
    ).populate('comments.userId', 'name email');

    if (!card) return res.status(404).json({ message: 'Không tìm thấy thẻ' });
    res.json(card);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm bình luận', error: error.message });
  }
};

// DELETE /api/cards/:id - Xóa thẻ
const deleteCard = async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) return res.status(404).json({ message: 'Không tìm thấy thẻ' });

    await Column.findByIdAndUpdate(card.columnId, {
      $pull: { cardOrder: card._id },
    });
    await card.deleteOne();

    res.json({ message: 'Đã xóa thẻ thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa thẻ', error: error.message });
  }
};

module.exports = { createCard, updateCard, moveCard, addComment, deleteCard };