import { FileText, X } from 'lucide-react';

const formatBytes = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
};

const DocumentDetailsModal = ({ document, onClose }) => {
  if (!document) return null;

  const badgeStyle =
    document.status === 'Indexed'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : document.status === 'Failed'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-sky-100 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-sky-100">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-sky-600" />
            <h3 className="text-base font-semibold text-blue-950">Document Details</h3>
          </div>
          <button
            type="button"
            className="text-slate-400 hover:text-blue-950 cursor-pointer"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3 text-sm">
          <div className="grid grid-cols-3 gap-2">
            <span className="text-slate-500">Filename</span>
            <span className="col-span-2 font-medium text-blue-950 break-all">
              {document.originalName}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <span className="text-slate-500">File Type</span>
            <span className="col-span-2 uppercase text-blue-950">{document.fileType}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <span className="text-slate-500">File Size</span>
            <span className="col-span-2 text-blue-950">{formatBytes(document.size)}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 items-center">
            <span className="text-slate-500">Status</span>
            <span className="col-span-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeStyle}`}
              >
                {document.status}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <span className="text-slate-500">Vector Chunks</span>
            <span className="col-span-2 text-blue-950">{document.chunkCount ?? 0}</span>
          </div>

          {document.pageCount !== null && document.pageCount !== undefined && (
            <div className="grid grid-cols-3 gap-2">
              <span className="text-slate-500">Page Count</span>
              <span className="col-span-2 text-blue-950">{document.pageCount}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <span className="text-slate-500">Uploaded On</span>
            <span className="col-span-2 text-blue-950">
              {new Date(document.createdAt).toLocaleString()}
            </span>
          </div>

          {document.errorMessage && (
            <div className="grid grid-cols-3 gap-2">
              <span className="text-red-600 font-medium">Error</span>
              <span className="col-span-2 text-red-600">{document.errorMessage}</span>
            </div>
          )}
        </div>

        <div className="flex justify-end px-5 py-3 bg-sky-50/60 border-t border-sky-100">
          <button
            type="button"
            className="px-4 py-1.5 rounded-lg bg-blue-950 hover:bg-blue-900 text-white text-sm font-medium cursor-pointer"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentDetailsModal;
