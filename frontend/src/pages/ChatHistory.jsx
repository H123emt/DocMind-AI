import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { MessageSquare, Trash2, ArrowRight, Loader2 } from 'lucide-react';
import { fetchConversations, deleteConversation } from '../features/chat/chatSlice';
import ConfirmModal from '../components/common/ConfirmModal';

const ChatHistory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { conversations, loadingConversations } = useSelector((state) => state.chat);
  const [convToDelete, setConvToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchConversations());
  }, [dispatch]);

  const handleConfirmDelete = async () => {
    if (!convToDelete) return;
    await dispatch(deleteConversation(convToDelete._id));
    setConvToDelete(null);
    toast.success('Conversation deleted.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">Chat History</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Reopen or manage your previous document Q&amp;A conversations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/assistant')}
          className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-900 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          Open AI Assistant
        </button>
      </div>

      <div className="bg-white border border-sky-100 rounded-xl shadow-xs overflow-hidden">
        {loadingConversations ? (
          <div className="p-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 size={18} className="animate-spin text-sky-600" />
            <span>Loading conversations...</span>
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare size={38} className="text-sky-400 mx-auto mb-3" />
            <h2 className="text-base font-semibold text-blue-950">No conversations yet</h2>
            <p className="text-sm text-slate-500 mt-1">
              Start a chat in the AI Assistant to see your history here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-sky-100">
            {conversations.map((conv) => (
              <div
                key={conv._id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-sky-50/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MessageSquare size={18} className="text-sky-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-blue-950 truncate">{conv.title}</div>
                    <div className="text-xs text-slate-500">
                      Last updated {new Date(conv.updatedAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/assistant?conversation=${conv._id}`)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-blue-950 text-xs font-medium cursor-pointer"
                  >
                    <span>Open</span>
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConvToDelete(conv)}
                    title="Delete Conversation"
                    className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        show={Boolean(convToDelete)}
        title="Delete Conversation"
        message={`Are you sure you want to delete "${convToDelete?.title}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConvToDelete(null)}
      />
    </div>
  );
};

export default ChatHistory;
