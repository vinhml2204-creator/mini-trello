import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { ArrowLeft, Plus, X, UserPlus } from 'lucide-react';
import api from '../api/axios';
import ColumnItem from '../components/ColumnItem';
import CardItem from '../components/CardItem';
import CardDetailModal from '../components/CardDetailModal';

export default function BoardDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [activeCard, setActiveCard] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isAddingCol, setIsAddingCol] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');

  // State mời thành viên
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const dragSourceColId = useRef(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const fetchBoard = async () => {
    try {
      const res = await api.get(`/boards/${id}`);
      const { board: b, columns: cols, cards } = res.data;

      const orderedCols = b.columnOrder
        .map((colId) => cols.find((c) => c._id === colId))
        .filter(Boolean)
        .map((col) => {
          const orderedCards = col.cardOrder
            .map((cardId) => cards.find((card) => card._id === cardId))
            .filter(Boolean);
          return { ...col, cards: orderedCards };
        });

      setBoard(b);
      setColumns(orderedCols);
    } catch (err) {
      console.error('Lỗi tải bảng:', err);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoard();
  }, [id]);

  // Mời thành viên bằng email
  const handleInviteMember = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try {
      await api.post(`/boards/${id}/members`, { email: inviteEmail.trim() });
      alert('Đã mời thành viên vào bảng!');
      setInviteEmail('');
      setShowInvite(false);
      fetchBoard();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể mời thành viên');
    }
  };

  // Cập nhật lại thẻ sau khi sửa hoặc thêm bình luận trong Modal
  const handleCardUpdated = (updatedCard) => {
    setColumns((prev) =>
      prev.map((col) =>
        col._id === updatedCard.columnId
          ? {
              ...col,
              cards: col.cards.map((c) => (c._id === updatedCard._id ? updatedCard : c)),
            }
          : col
      )
    );
    setSelectedCard(updatedCard);
  };

  const handleAddColumn = async (e) => {
    e.preventDefault();
    if (!newColTitle.trim()) return;
    try {
      const res = await api.post('/columns', { boardId: id, title: newColTitle.trim() });
      setColumns([...columns, { ...res.data, cards: [] }]);
      setNewColTitle('');
      setIsAddingCol(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo cột');
    }
  };

  const handleDeleteColumn = async (columnId) => {
    if (!window.confirm('Xóa cột này sẽ xóa toàn bộ thẻ bên trong. Tiếp tục?')) return;
    try {
      await api.delete(`/columns/${columnId}`);
      setColumns(columns.filter((c) => c._id !== columnId));
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa cột');
    }
  };

  const handleAddCard = async (columnId, title, priority) => {
    try {
      const res = await api.post('/cards', { boardId: id, columnId, title, priority });
      setColumns((prev) =>
        prev.map((col) =>
          col._id === columnId ? { ...col, cards: [...col.cards, res.data] } : col
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo thẻ');
    }
  };

  const handleDeleteCard = async (cardId, columnId) => {
    try {
      await api.delete(`/cards/${cardId}`);
      setColumns((prev) =>
        prev.map((col) =>
          col._id === columnId
            ? { ...col, cards: col.cards.filter((c) => c._id !== cardId) }
            : col
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa thẻ');
    }
  };

  const findColumnById = (itemId) => {
    const directCol = columns.find((c) => c._id === itemId);
    if (directCol) return directCol;
    return columns.find((c) => c.cards.some((card) => card._id === itemId));
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const col = findColumnById(active.id);
    if (!col) return;
    const card = col.cards.find((c) => c._id === active.id);
    setActiveCard(card || null);
    dragSourceColId.current = col._id;
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeCol = findColumnById(active.id);
    const overCol = findColumnById(over.id);

    if (!activeCol || !overCol || activeCol._id === overCol._id) return;

    setColumns((prev) => {
      const sourceCol = prev.find((c) => c._id === activeCol._id);
      const destCol = prev.find((c) => c._id === overCol._id);
      const movingCard = sourceCol.cards.find((c) => c._id === active.id);
      if (!movingCard) return prev;

      const overCardIndex = destCol.cards.findIndex((c) => c._id === over.id);
      const insertIndex = overCardIndex >= 0 ? overCardIndex : destCol.cards.length;

      return prev.map((col) => {
        if (col._id === sourceCol._id) {
          return { ...col, cards: col.cards.filter((c) => c._id !== active.id) };
        }
        if (col._id === destCol._id) {
          const updatedCards = [...col.cards];
          updatedCards.splice(insertIndex, 0, { ...movingCard, columnId: destCol._id });
          return { ...col, cards: updatedCards };
        }
        return col;
      });
    });
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) {
      dragSourceColId.current = null;
      fetchBoard();
      return;
    }

    const activeCol = findColumnById(active.id);
    const overCol = findColumnById(over.id);

    if (!activeCol || !overCol) {
      dragSourceColId.current = null;
      return;
    }

    let finalIndex = activeCol.cards.findIndex((c) => c._id === active.id);

    if (activeCol._id === overCol._id && active.id !== over.id) {
      const oldIndex = activeCol.cards.findIndex((c) => c._id === active.id);
      const newIndex = activeCol.cards.findIndex((c) => c._id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        finalIndex = newIndex;
        setColumns((prev) =>
          prev.map((col) =>
            col._id === activeCol._id
              ? { ...col, cards: arrayMove(col.cards, oldIndex, newIndex) }
              : col
          )
        );
      }
    }

    try {
      await api.put('/cards/move', {
        cardId: active.id,
        sourceColumnId: dragSourceColId.current,
        destColumnId: overCol._id,
        newIndex: finalIndex,
      });
    } catch (err) {
      console.error('Lỗi lưu vị trí thẻ:', err);
      fetchBoard();
    } finally {
      dragSourceColId.current = null;
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-600">Đang tải bảng...</div>;

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-600 to-indigo-700">
      {/* Header bảng */}
      <header className="bg-black/20 backdrop-blur-sm px-6 py-3.5 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </button>
          <div>
            <h1 className="font-bold text-lg leading-tight">{board?.title}</h1>
            {board?.description && (
              <p className="text-xs text-white/80">{board.description}</p>
            )}
          </div>
        </div>

        {/* Thành viên & Nút mời */}
        <div className="flex items-center gap-3 relative">
          <div className="flex -space-x-2">
            {board?.members?.map((m) => (
              <div
                key={m.userId?._id}
                title={`${m.userId?.name} (${m.userId?.email})`}
                className="w-8 h-8 rounded-full bg-white text-blue-700 font-bold text-xs flex items-center justify-center border-2 border-indigo-600 uppercase"
              >
                {m.userId?.name?.charAt(0) || '?'}
              </div>
            ))}
          </div>

          <button
            onClick={() => setShowInvite(!showInvite)}
            className="flex items-center gap-1.5 text-sm bg-white text-blue-700 hover:bg-blue-50 font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Mời thành viên
          </button>

          {showInvite && (
            <form
              onSubmit={handleInviteMember}
              className="absolute right-0 top-12 w-72 bg-white text-slate-800 p-4 rounded-xl shadow-xl z-40 border border-slate-200"
            >
              <h3 className="text-sm font-bold mb-2">Mời vào bảng</h3>
              <input
                type="email"
                required
                placeholder="Nhập email người dùng..."
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInvite(false)}
                  className="px-3 py-1.5 text-xs bg-slate-100 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs bg-blue-600 text-white font-medium rounded-lg cursor-pointer"
                >
                  Gửi lời mời
                </button>
              </div>
            </form>
          )}
        </div>
      </header>

      {/* Khu vực các cột Kanban */}
      <main className="flex-1 overflow-x-auto p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex items-start gap-5 h-full">
            {columns.map((column) => (
              <ColumnItem
                key={column._id}
                column={column}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
                onDeleteColumn={handleDeleteColumn}
                onCardClick={setSelectedCard}
              />
            ))}

            {/* Nút / Form thêm cột mới */}
            <div className="w-72 shrink-0">
              {isAddingCol ? (
                <form
                  onSubmit={handleAddColumn}
                  className="bg-slate-200 p-3 rounded-xl space-y-2"
                >
                  <input
                    type="text"
                    autoFocus
                    required
                    placeholder="Nhập tên cột mới..."
                    value={newColTitle}
                    onChange={(e) => setNewColTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg cursor-pointer"
                    >
                      Thêm cột
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingCol(false)}
                      className="p-1.5 text-slate-600 hover:bg-slate-300 rounded-lg cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setIsAddingCol(true)}
                  className="w-full flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white font-medium text-sm px-4 py-3 rounded-xl transition cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                  Thêm cột mới
                </button>
              )}
            </div>
          </div>

          <DragOverlay>
            {activeCard ? <CardItem card={activeCard} /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Modal chi tiết thẻ */}
      {selectedCard && (
        <CardDetailModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
          onCardUpdated={handleCardUpdated}
        />
      )}
    </div>
  );
}