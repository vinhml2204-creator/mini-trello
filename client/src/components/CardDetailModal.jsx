import { useState } from 'react';
import { X, Calendar, MessageSquare, Send, AlignLeft } from 'lucide-react';
import api from '../api/axios';

export default function CardDetailModal({ card, onClose, onCardUpdated }) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');
  const [priority, setPriority] = useState(card.priority || 'medium');
  const [dueDate, setDueDate] = useState(
    card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : ''
  );
  const [commentText, setCommentText] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await api.put(`/cards/${card._id}`, {
        title: title.trim(),
        description,
        priority,
        dueDate: dueDate || null,
      });
      onCardUpdated(res.data);
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu thẻ');
    } finally {
      setSaving(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await api.post(`/cards/${card._id}/comments`, {
        text: commentText.trim(),
      });
      onCardUpdated(res.data);
      setCommentText('');
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi gửi bình luận');
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-slate-800">Chi tiết công việc</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form chỉnh sửa thông tin thẻ */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Tiêu đề
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Độ ưu tiên
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-600 mb-1">
                <Calendar className="w-3.5 h-3.5" /> Hạn chót
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-600 mb-1">
              <AlignLeft className="w-3.5 h-3.5" /> Mô tả chi tiết
            </label>
            <textarea
              rows={3}
              placeholder="Thêm mô tả công việc..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>

        {/* Khu vực Bình luận */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-3">
            <MessageSquare className="w-4 h-4" />
            Bình luận ({card.comments?.length || 0})
          </h3>

          <form onSubmit={handleAddComment} className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Viết bình luận..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
              title="Gửi bình luận"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2.5 max-h-48 overflow-y-auto">
            {card.comments && card.comments.length > 0 ? (
              card.comments.map((cmt, idx) => (
                <div key={cmt._id || idx} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-slate-700">
                      {cmt.userId?.name || 'Thành viên'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(cmt.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{cmt.text}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-2">
                Chưa có bình luận nào.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}