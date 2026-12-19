import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2, Calendar, MessageSquare } from 'lucide-react';

const priorityStyles = {
  low: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
};

const priorityLabels = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
};

export default function CardItem({ card, onDelete, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card._id,
    data: { type: 'Card', card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick && onClick(card)}
      className="group bg-white p-3 rounded-lg shadow-sm border border-slate-200 hover:border-blue-400 cursor-grab active:cursor-grabbing transition"
    >
      <div className="flex justify-between items-start gap-2">
        <p className="text-sm font-medium text-slate-800 break-words">
          {card.title}
        </p>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card._id, card.columnId);
            }}
            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 p-0.5 rounded transition cursor-pointer"
            title="Xóa thẻ"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="mt-2.5 flex items-center flex-wrap gap-2">
        <span
          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
            priorityStyles[card.priority] || priorityStyles.medium
          }`}
        >
          {priorityLabels[card.priority] || 'Trung bình'}
        </span>

        {card.dueDate && (
          <span className="flex items-center gap-1 text-[11px] text-slate-500">
            <Calendar className="w-3 h-3" />
            {new Date(card.dueDate).toLocaleDateString('vi-VN')}
          </span>
        )}

        {card.comments?.length > 0 && (
          <span className="flex items-center gap-1 text-[11px] text-slate-500 ml-auto">
            <MessageSquare className="w-3 h-3" />
            {card.comments.length}
          </span>
        )}
      </div>
    </div>
  );
}