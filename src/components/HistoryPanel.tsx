'use client';

import type { HistoryItem } from '@/types';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function HistoryPanel({ history, onSelect, onRemove, onClear }: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <div className="text-center py-10">
        <svg className="w-8 h-8 mx-auto mb-2 text-[var(--color-border-light)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-[13px] text-[var(--color-warm-gray)]">暂无历史记录</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-medium text-black">历史记录</span>
        <button onClick={onClear} className="text-[12px] text-[var(--color-warm-gray)] hover:text-black transition-colors">
          清空
        </button>
      </div>
      <div className="space-y-1 max-h-72 overflow-y-auto">
        {history.map((item) => (
          <div key={item.id}
            className="group flex items-start gap-2 p-2.5 rounded-[10px] hover:bg-[#f5f5f5] cursor-pointer transition-colors"
            onClick={() => onSelect(item)}>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] text-[var(--color-dark-gray)] truncate">{item.text}</p>
              <p className="text-[11px] text-[var(--color-warm-gray)] mt-0.5">
                {new Date(item.createdAt).toLocaleTimeString()}
              </p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
              className="opacity-0 group-hover:opacity-100 p-1 text-[var(--color-warm-gray)] hover:text-black transition-all">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
