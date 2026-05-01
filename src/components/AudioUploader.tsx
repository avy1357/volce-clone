'use client';

import { useState, useCallback, useRef } from 'react';
import { SUPPORTED_AUDIO_FORMATS, MAX_AUDIO_SIZE } from '@/types';

interface AudioUploaderProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export function AudioUploader({ onFileSelect, disabled }: AudioUploaderProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): boolean => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!SUPPORTED_AUDIO_FORMATS.includes(ext)) {
      setError(`不支持的格式: .${ext}`);
      return false;
    }
    if (file.size > MAX_AUDIO_SIZE) {
      setError(`文件过大: ${(file.size / 1024 / 1024).toFixed(1)}MB，最大 10MB`);
      return false;
    }
    setError(null);
    return true;
  }, []);

  const handleFile = useCallback((file: File) => {
    if (validateFile(file)) {
      setFileName(file.name);
      setFileSize(file.size);
      onFileSelect(file);
    }
  }, [validateFile, onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  const handleClick = useCallback(() => inputRef.current?.click(), []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="space-y-2">
      <label className="text-[14px] font-medium text-black">上传音频</label>
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative border border-dashed rounded-[12px] p-5 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-black/20 bg-[var(--color-warm-stone)]'
            : fileName
            ? 'border-black/10 bg-[#fafafa]'
            : 'border-[var(--color-border-light)] hover:border-black/15 hover:bg-[#fafafa]'
        } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      >
        <input ref={inputRef} type="file"
          accept={SUPPORTED_AUDIO_FORMATS.map((f) => `.${f}`).join(',')}
          onChange={handleInputChange} className="hidden" disabled={disabled} />
        {fileName ? (
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-2 text-black">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-[13px] font-medium">{fileName}</span>
            </div>
            <p className="text-[11px] text-[var(--color-warm-gray)]">{(fileSize / 1024).toFixed(1)} KB · 点击更换</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            <svg className="w-7 h-7 mx-auto text-[var(--color-border-light)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <p className="text-[13px] text-[var(--color-dark-gray)]">拖拽或点击上传音频</p>
            <p className="text-[11px] text-[var(--color-warm-gray)]">{SUPPORTED_AUDIO_FORMATS.join(', ')} · 最大 10MB</p>
          </div>
        )}
      </div>
      {error && <p className="text-[12px] text-red-500">{error}</p>}
    </div>
  );
}
