import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FileText,
  CheckCircle2,
  Clock,
  MessageSquare,
  Upload,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { fetchDashboardStats } from '../features/chat/chatSlice';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { dashboard, dashboardLoading } = useSelector((state) => state.chat);
  const { stats, recentDocuments, recentConversations } = dashboard;

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const statCards = [
    {
      label: 'Total Documents',
      value: stats.totalDocuments,
      icon: FileText,
      iconWrap: 'bg-sky-100 text-blue-950',
    },
    {
      label: 'Indexed & Ready',
      value: stats.indexedDocuments,
      icon: CheckCircle2,
      iconWrap: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Processing',
      value: stats.processingDocuments,
      icon: Clock,
      iconWrap: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Questions Asked',
      value: stats.totalQuestions,
      icon: MessageSquare,
      iconWrap: 'bg-sky-50 text-sky-600',
    },
  ];

  const getStatusBadge = (status) => {
    if (status === 'Indexed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Failed') return 'bg-red-50 text-red-700 border-red-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Overview of your knowledge base, indexed documents, and AI conversations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/documents"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 text-blue-950 text-sm font-medium transition-colors"
          >
            <Upload size={16} />
            <span>Quick Upload</span>
          </Link>
          <Link
            to="/assistant"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-950 hover:bg-blue-900 text-white text-sm font-medium transition-colors"
          >
            <Sparkles size={16} />
            <span>Ask AI</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-sky-100 rounded-xl p-4 shadow-xs flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-medium text-slate-500">{card.label}</div>
                {dashboardLoading ? (
                  <div className="mt-2 h-7 w-12 rounded bg-sky-100 animate-pulse" />
                ) : (
                  <div className="text-2xl font-bold text-blue-950 mt-1">{card.value}</div>
                )}
              </div>
              <div className={`rounded-xl p-2.5 ${card.iconWrap}`}>
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Documents & Recent Conversations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-sky-100 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-blue-950">Recent Documents</h2>
            <Link
              to="/documents"
              className="text-xs font-medium text-sky-600 hover:text-sky-700 inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {dashboardLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">Loading documents...</div>
          ) : recentDocuments.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No documents uploaded yet. Upload a PDF, DOCX, or TXT file to get started.
            </div>
          ) : (
            <div className="divide-y divide-sky-100">
              {recentDocuments.map((doc) => (
                <div key={doc._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText size={16} className="text-sky-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-blue-950 truncate">
                        {doc.originalName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {doc.fileType?.toUpperCase()} • {doc.chunkCount || 0} chunks
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium border shrink-0 ${getStatusBadge(
                      doc.status
                    )}`}
                  >
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-sky-100 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-blue-950">Recent Conversations</h2>
            <Link
              to="/history"
              className="text-xs font-medium text-sky-600 hover:text-sky-700 inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {dashboardLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">Loading conversations...</div>
          ) : recentConversations.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No conversations yet. Start asking questions in the AI Assistant.
            </div>
          ) : (
            <div className="divide-y divide-sky-100">
              {recentConversations.map((conv) => (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => navigate(`/assistant?conversation=${conv._id}`)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-sky-50/60 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageSquare size={16} className="text-sky-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-blue-950 truncate">{conv.title}</div>
                      <div className="text-xs text-slate-500">
                        {conv.messageCount} messages •{' '}
                        {new Date(conv.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
