'use client';

import { useState, useCallback } from 'react';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  onSegment?: (text: string) => void;
  isSegmenting?: boolean;
  maxLength?: number;
}

export function TextInput({ value, onChange, onSegment, isSegmenting, maxLength = 5000 }: TextInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      if (newValue.length <= maxLength) {
        onChange(newValue);
      }
    },
    [maxLength, onChange]
  );

  const handleSegment = useCallback(() => {
    onSegment?.(value);
  }, [value, onSegment]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[14px] font-medium text-black">输入文本</label>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSegment}
            disabled={!value.trim() || isSegmenting}
            className="text-[12px] font-medium px-3.5 py-1.5 rounded-full bg-[var(--color-warm-stone)] text-black hover:bg-[#ebe8e4] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            style={{ boxShadow: 'var(--shadow-warm)' }}
          >
            {isSegmenting ? '分词中...' : 'AI 分词'}
          </button>
          <span className="text-[12px] text-[var(--color-warm-gray)] tabular-nums">
            {value.length}/{maxLength}
          </span>
        </div>
      </div>
      <textarea
        value={value}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="请输入要合成的文本，支持中文、英文、数字混合..."
        rows={5}
        className={`w-full px-4 py-3 rounded-[12px] border resize-none transition-all text-[15px] text-black placeholder:text-[var(--color-warm-gray)] bg-white ${
          isFocused
            ? 'border-black/20 shadow-[0_0_0_2px_rgba(0,0,0,0.04)]'
            : 'border-[var(--color-border-light)] hover:border-black/10'
        }`}
        style={{ boxShadow: isFocused ? undefined : 'var(--shadow-inset)' }}
      />
    </div>
  );
}
