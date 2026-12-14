import { useState } from 'react';
import { FileText, ChevronDown, ChevronUp } from 'lucide-react';

const SourceCitations = ({ sources }) => {
  const [selectedIndex, setSelectedIndex] = useState(null);

  if (!sources || sources.length === 0) return null;

  const activeSource = selectedIndex !== null ? sources[selectedIndex] : null;

  return (
    <div className="mt-3 pt-2.5 border-t border-sky-100">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Sources ({sources.length})
        </span>
        {selectedIndex !== null && (
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            className="text-[11px] font-medium text-sky-600 hover:text-sky-700 cursor-pointer"
          >
            Hide excerpt
          </button>
        )}
      </div>

      {/* Compact Horizontal Source Pills */}
      <div className="flex flex-wrap gap-1.5">
        {sources.map((src, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={`${src.documentId}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(isSelected ? null : idx)}
              title="Click to view source excerpt"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer max-w-full ${
                isSelected
                  ? 'bg-blue-950 text-white border-blue-950'
                  : 'bg-sky-50 text-blue-950 border-sky-200 hover:bg-sky-100'
              }`}
            >
              <FileText size={12} className={isSelected ? 'text-sky-300 shrink-0' : 'text-sky-600 shrink-0'} />
              <span className="truncate max-w-44">{src.documentName}</span>
              {src.pageNumber !== null && src.pageNumber !== undefined && (
                <span className={isSelected ? 'text-sky-200 shrink-0' : 'text-slate-500 shrink-0'}>
                  · p.{src.pageNumber}
                </span>
              )}
              {isSelected ? <ChevronUp size={12} className="shrink-0" /> : <ChevronDown size={12} className="shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Expanded Excerpt Preview */}
      {activeSource && (
        <div className="mt-2 bg-sky-50/70 border border-sky-200 border-l-4 border-l-blue-950 rounded-lg px-3 py-2 text-xs">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-semibold text-blue-950 truncate">
              {activeSource.documentName}
            </span>
            {activeSource.pageNumber !== null && activeSource.pageNumber !== undefined && (
              <span className="px-2 py-0.5 rounded bg-white border border-sky-200 text-blue-950 font-medium shrink-0">
                Page {activeSource.pageNumber}
              </span>
            )}
          </div>
          <p className="text-slate-600 leading-relaxed">{activeSource.excerpt}</p>
        </div>
      )}
    </div>
  );
};

export default SourceCitations;
