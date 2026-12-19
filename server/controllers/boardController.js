const Board = require('../models/Board');
const Column = require('../models/Column');
const Card = require('../models/Card');
const User = require('../models/User');

// POST /api/boards - Tạo bảng mới + tự tạo 3 cột mặc định
const createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ message: 'Vui lòng nhập tên bảng' });

    const board = await Board.create({
      title,
      description: description || '',
      ownerId: req.user.id,
      members: [{ userId: req.user.id, role: 'admin' }],
    });

    // Tự động tạo 3 cột mặc định
    const defaultTitles = ['To Do', 'In Progress', 'Done'];
    const createdColumns = await Promise.all(
      defaultTitles.map((colTitle) =>
        Column.create({ boardId: board._id, title: colTitle, cardOrder: [] })
      )
    );

    board.columnOrder = createdColumns.map((col) => col._id);
    await board.save();

    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo bảng', error: error.message });
  }
};

// GET /api/boards - Lấy danh sách tất cả bảng mà user tham gia
const getMyBoards = async (req, res) => {
  try {
    const boards = await Board.find({
      'members.userId': req.user.id,
    }).sort({ createdAt: -1 });

    res.json(boards);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách bảng', error: error.message });
  }
};

// GET /api/boards/:id - Lấy chi tiết 1 bảng kèm toàn bộ Columns và Cards
const getBoardDetails = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id).populate(
      'members.userId',
      'name email avatar'
    );

    if (!board) return res.status(404).json({ message: 'Không tìm thấy bảng' });

    // Kiểm tra quyền truy cập
    const isMember = board.members.some(
      (m) => m.userId._id.toString() === req.user.id
    );
    if (!isMember) return res.status(403).json({ message: 'Bạn không có quyền xem bảng này' });

    const columns = await Column.find({ boardId: board._id });
    const cards = await Card.find({ boardId: board._id })
  .populate('assignees', 'name email')
  .populate('comments.userId', 'name email');
    res.json({ board, columns, cards });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy chi tiết bảng', error: error.message });
  }
};

// POST /api/boards/:id/members - Mời thành viên bằng email
const inviteMember = async (req, res) => {
  try {
    const { email } = req.body;
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Không tìm thấy bảng' });

    const userToInvite = await User.findOne({ email });
    if (!userToInvite) return res.status(404).json({ message: 'Không tìm thấy tài khoản với email này' });

    const alreadyMember = board.members.some(
      (m) => m.userId.toString() === userToInvite._id.toString()
    );
    if (alreadyMember) return res.status(400).json({ message: 'Người này đã ở trong bảng rồi' });

    board.members.push({ userId: userToInvite._id, role: 'member' });
    await board.save();

    res.json({ message: 'Đã mời thành viên thành công', board });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi mời thành viên', error: error.message });
  }
};

// DELETE /api/boards/:id - Xóa bảng (chỉ chủ bảng được xóa)
const deleteBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Không tìm thấy bảng' });

    if (board.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Chỉ chủ bảng mới có quyền xóa' });
    }

    await Card.deleteMany({ boardId: board._id });
    await Column.deleteMany({ boardId: board._id });
    await board.deleteOne();

    res.json({ message: 'Đã xóa bảng thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa bảng', error: error.message });
  }
};

module.exports = { createBoard, getMyBoards, getBoardDetails, inviteMember, deleteBoard };