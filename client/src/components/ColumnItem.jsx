import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Trash2, X } from 'lucide-react';
import CardItem from './CardItem';

export default function ColumnItem({ column, onAddCard, onDeleteCard, onDeleteColumn, onCardClick }) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');

  const { setNodeRef } = useDroppable({
    id: column._id,
    data: { type: 'Column', column },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCard(column._id, title.trim(), priority);
    setTitle('');
    setPriority('medium');
    setIsAdding(false);
  };

  return (
    <div className="w-72 shrink-0 bg-slate-200/80 rounded-xl p-3 flex flex-col max-h-full">
      {/* Tiêu đề cột */}
      <div className="flex justify-between items-center mb-3 px-1">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-slate-800 text-sm">{column.title}</h3>
          <span className="text-xs bg-slate-300 text-slate-700 font-semibold px-2 py-0.5 rounded-full">
            {column.cards.length}
          </span>
        </div>
        <button
          onClick={() => onDeleteColumn(column._id)}
          className="text-slate-500 hover:text-red-500 p-1 rounded transition cursor-pointer"
          title="Xóa cột"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Danh sách thẻ (vùng thả) */}
      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto space-y-2.5 min-h-[40px] pr-0.5"
      >
        <SortableContext
          items={column.cards.map((c) => c._id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.map((card) => (
            <CardItem key={card._id} card={card} onDelete={onDeleteCard} onClick={onCardClick} />
          ))}
        </SortableContext>
      </div>

      {/* Form thêm thẻ */}
      <div className="mt-3">
        {isAdding ? (
          <form onSubmit={handleSubmit} className="bg-white p-2.5 rounded-lg shadow-sm space-y-2">
            <textarea
              rows={2}
              autoFocus
              required
              placeholder="Nhập nội dung công việc..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-sm px-2 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex items-center justify-between gap-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="text-xs border border-slate-300 rounded px-2 py-1 focus:outline-none"
              >
                <option value="low">Ưu tiên: Thấp</option>
                <option value="medium">Ưu tiên: Trung bình</option>
                <option value="high">Ưu tiên: Cao</option>
              </select>
              <div className="flex items-center gap-1">
                <button
                  type="submit"
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded cursor-pointer"
                >
                  Thêm
                </button>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="p-1 text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-300/70 px-2.5 py-2 rounded-lg transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm thẻ mới
          </button>
        )}
      </div>
    </div>
  );
}