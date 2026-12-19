import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, LogOut, LayoutDashboard } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [boards, setBoards] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showForm, setShowForm] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchBoards = async () => {
    try {
      const res = await api.get('/boards');
      setBoards(res.data);
    } catch (err) {
      console.error('Lỗi tải danh sách bảng:', err);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await api.post('/boards', { title, description });
      setBoards([res.data, ...boards]);
      setTitle('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể tạo bảng');
    }
  };

  const handleDeleteBoard = async (e, boardId) => {
    e.stopPropagation(); // Tránh kích hoạt sự kiện bấm mở bảng
    if (!window.confirm('Bạn có chắc muốn xóa bảng này không?')) return;
    try {
      await api.delete(`/boards/${boardId}`);
      setBoards(boards.filter((b) => b._id !== boardId));
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa bảng');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Thanh Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
          <LayoutDashboard className="w-6 h-6" />
          <span>Mini Trello</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600 font-medium">
            Xin chào, {user?.name}
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </nav>

      {/* Nội dung chính */}
      <main className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Bảng của bạn</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            Tạo bảng mới
          </button>
        </div>

        {/* Form tạo bảng mới */}
        {showForm && (
          <form
            onSubmit={handleCreateBoard}
            className="bg-white p-5 rounded-xl shadow-sm mb-6 border border-slate-200 max-w-md"
          >
            <h3 className="font-semibold text-slate-800 mb-3">Tạo bảng dự án mới</h3>
            <div className="space-y-3">
              <input
                type="text"
                required
                placeholder="Tên bảng (VD: Dự án Mini Trello)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Mô tả ngắn (không bắt buộc)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Tạo ngay
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-medium rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Danh sách các bảng */}
        {boards.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500">Bạn chưa có bảng nào. Hãy bấm "Tạo bảng mới" để bắt đầu!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {boards.map((board) => (
              <div
                key={board._id}
                onClick={() => navigate(`/board/${board._id}`)}
                className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md border border-slate-200 transition cursor-pointer flex flex-col justify-between min-h-[120px]"
              >
                <div className="flex justify-between items-start gap-2">
                  <h2 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition">
                    {board.title}
                  </h2>
                  <button
                    onClick={(e) => handleDeleteBoard(e, board._id)}
                    className="text-slate-400 hover:text-red-500 p-1 rounded transition cursor-pointer"
                    title="Xóa bảng"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {board.description && (
                  <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                    {board.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}