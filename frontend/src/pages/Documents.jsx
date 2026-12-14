import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  Upload,
  FileText,
  Trash2,
  RefreshCw,
  Eye,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  fetchDocuments,
  uploadDocument,
  deleteDocument,
  reprocessDocument,
} from '../features/documents/documentSlice';
import ConfirmModal from '../components/common/ConfirmModal';
import DocumentDetailsModal from '../components/documents/DocumentDetailsModal';

const formatBytes = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
};

const Documents = () => {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { items: documents, loading, uploading, processingIds, error } = useSelector(
    (state) => state.documents
  );

  const [selectedDoc, setSelectedDoc] = useState(null);
  const [docToDelete, setDocToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(fetchDocuments());
  }, [dispatch]);

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await dispatch(uploadDocument(file));
    e.target.value = '';

    if (uploadDocument.fulfilled.match(result)) {
      if (result.payload.indexingFailed) {
        toast.warning(result.payload.message);
      } else {
        toast.success(result.payload.message || 'Document indexed successfully.');
      }
    } else {
      toast.error(result.payload || 'Document upload failed.');
    }
  };

  const handleReprocess = async (id) => {
    const result = await dispatch(reprocessDocument(id));
    if (reprocessDocument.fulfilled.match(result)) {
      toast.success('Document reprocessed and indexed.');
    } else {
      toast.error(result.payload || 'Reprocessing failed.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!docToDelete) return;
    setDeleting(true);
    const result = await dispatch(deleteDocument(docToDelete._id));
    setDeleting(false);
    setDocToDelete(null);

    if (deleteDocument.fulfilled.match(result)) {
      toast.success('Document and associated vector chunks deleted.');
    } else {
      toast.error(result.payload || 'Failed to delete document.');
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Indexed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Failed') return 'bg-red-50 text-red-700 border-red-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">My Documents</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Upload PDF, DOCX, or TXT files to index them for semantic search and Q&amp;A.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={handleFileSelected}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-900 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            <span>{uploading ? 'Uploading & Indexing...' : 'Upload Document'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white border border-sky-100 rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 size={18} className="animate-spin text-sky-600" />
            <span>Loading your documents...</span>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center">
            <FileText size={38} className="text-sky-400 mx-auto mb-3" />
            <h2 className="text-base font-semibold text-blue-950">No documents uploaded yet</h2>
            <p className="text-sm text-slate-500 mt-1 mb-4">
              Upload company policies, manuals, or reports (PDF, DOCX, TXT up to 10MB).
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-blue-950 text-sm font-medium cursor-pointer"
            >
              Upload your first document
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sky-50/80 border-b border-sky-100 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Document Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Chunks</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Uploaded</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 text-sm">
                {documents.map((doc) => {
                  const isReprocessing = processingIds.includes(doc._id);
                  const displayStatus = isReprocessing ? 'Processing' : doc.status;
                  return (
                    <tr key={doc._id} className="hover:bg-sky-50/40 transition-colors">
                      <td className="py-3 px-4 font-medium text-blue-950">
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-sky-600 shrink-0" />
                          <span className="truncate max-w-xs">{doc.originalName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 uppercase text-slate-500 text-xs font-medium">
                        {doc.fileType}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{formatBytes(doc.size)}</td>
                      <td className="py-3 px-4 text-slate-600">{doc.chunkCount ?? 0}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(
                            displayStatus
                          )}`}
                        >
                          {displayStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            className="p-1.5 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 text-blue-950 cursor-pointer"
                            title="View Details"
                            onClick={() => setSelectedDoc(doc)}
                          >
                            <Eye size={14} />
                          </button>

                          {doc.status === 'Failed' && (
                            <button
                              type="button"
                              className="p-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                              title="Reprocess Document"
                              onClick={() => handleReprocess(doc._id)}
                              disabled={isReprocessing}
                            >
                              <RefreshCw size={14} className={isReprocessing ? 'animate-spin' : ''} />
                            </button>
                          )}

                          <button
                            type="button"
                            className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 cursor-pointer"
                            title="Delete Document"
                            onClick={() => setDocToDelete(doc)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DocumentDetailsModal document={selectedDoc} onClose={() => setSelectedDoc(null)} />

      <ConfirmModal
        show={Boolean(docToDelete)}
        title="Delete Document"
        message={`Are you sure you want to delete "${docToDelete?.originalName}"? This will also permanently remove all its vector chunks.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDocToDelete(null)}
      />
    </div>
  );
};

export default Documents;
