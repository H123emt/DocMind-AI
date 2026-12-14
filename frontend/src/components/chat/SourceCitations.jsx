import { FileText } from 'lucide-react';

const SourceCitations = ({ sources }) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 pt-2.5 border-t border-sky-200/70">
      <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase mb-2">
        Sources ({sources.length})
      </div>
      <div className="flex flex-col gap-2">
        {sources.map((src, idx) => (
          <div
            key={`${src.documentId}-${idx}`}
            className="bg-white border border-sky-100 border-l-4 border-l-sky-500 rounded-lg px-3 py-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 font-semibold text-blue-950 truncate">
                <FileText size={13} className="text-sky-600 shrink-0" />
                <span className="truncate">{src.documentName}</span>
              </div>
              {src.pageNumber !== null && src.pageNumber !== undefined && (
                <span className="px-2 py-0.5 rounded bg-sky-50 border border-sky-200 text-blue-950 font-medium shrink-0">
                  Page {src.pageNumber}
                </span>
              )}
            </div>
            <p className="text-slate-600 leading-relaxed">{src.excerpt}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SourceCitations;
