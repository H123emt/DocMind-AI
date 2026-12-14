import { X } from 'lucide-react';

const ConfirmModal = ({
  show,
  title,
  message,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-sky-100 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-sky-100">
          <h3 className="text-base font-semibold text-blue-950">{title}</h3>
          <button
            type="button"
            className="text-slate-400 hover:text-blue-950 cursor-pointer"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm text-slate-600">{message}</p>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 bg-sky-50/60 border-t border-sky-100">
          <button
            type="button"
            className="px-3.5 py-1.5 rounded-lg border border-sky-200 bg-white text-sm font-medium text-blue-950 hover:bg-sky-50 cursor-pointer"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-sm font-medium text-white cursor-pointer"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
