'use client';

import type { SegmentResult } from '@/types';

interface SegmentedTextProps {
  result: SegmentResult | null;
  isSegmenting: boolean;
}

const TYPE_COLORS: Record<string, string> = {
  word: 'bg-[#f0f0f0] text-black border-[#e5e5e5]',
  punctuation: 'bg-transparent text-[var(--color-warm-gray)] border-transparent',
  english: 'bg-[#f5f2ef] text-[var(--color-dark-gray)] border-[#ebe8e4]',
  number: 'bg-[#f5f2ef] text-[var(--color-dark-gray)] border-[#ebe8e4]',
  emoji: 'bg-[#f5f2ef] text-[var(--color-dark-gray)] border-[#ebe8e4]',
};

const TYPE_LABELS: Record<string, string> = {
  word: '词', punctuation: '标点', english: '英文', number: '数字', emoji: '表情',
};

export function SegmentedText({ result, isSegmenting }: SegmentedTextProps) {
  if (isSegmenting) {
    return (
      <div className="flex items-center gap-2 py-2">
        <div className="w-3 h-3 border-[1.5px] border-black/30 border-t-black rounded-full animate-spin" />
        <span className="text-[13px] text-[var(--color-dark-gray)]">正在分词...</span>
      </div>
    );
  }

  if (!result || result.segments.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-medium text-black">分词结果</span>
        <span className="text-[12px] text-[var(--color-warm-gray)]">{result.segments.length} 个片段</span>
      </div>
      <div className="flex flex-wrap gap-1 p-4 rounded-[12px] bg-[#fafafa] border border-[var(--color-border-light)]">
        {result.segments.map((segment, i) => (
          <span key={i}
            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[13px] ${TYPE_COLORS[segment.type]}`}
            title={`${TYPE_LABELS[segment.type]}: ${segment.text}`}>
            {segment.text}
          </span>
        ))}
      </div>
    </div>
  );
}
