'use client';

interface AudioPlayerProps {
  isPlaying: boolean;
  isStreaming: boolean;
  isSynthesizing: boolean;
  error: string | null;
  audioUrl: string | null;
  progress: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onAbort: () => void;
  onDownload?: () => void;
}

export function AudioPlayer({
  isPlaying, isStreaming, isSynthesizing, error, audioUrl, progress,
  onPlay, onPause, onStop, onAbort, onDownload,
}: AudioPlayerProps) {
  const isActive = isStreaming || isSynthesizing;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {isActive ? (
          <button onClick={onAbort}
            className="w-10 h-10 rounded-full bg-black hover:bg-[#333] text-white flex items-center justify-center transition-colors"
            style={{ boxShadow: 'var(--shadow-button)' }}>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="6" width="12" height="12" rx="1" />
            </svg>
          </button>
        ) : audioUrl ? (
          <button onClick={isPlaying ? onPause : onPlay}
            className="w-10 h-10 rounded-full bg-black hover:bg-[#333] text-white flex items-center justify-center transition-colors"
            style={{ boxShadow: 'var(--shadow-button)' }}>
            {isPlaying ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        ) : (
          <div className="w-10 h-10 rounded-full bg-[#f5f5f5] text-[var(--color-warm-gray)] flex items-center justify-center">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        )}

        <div className="flex-1">
          {isActive ? (
            <div className="space-y-1.5">
              <div className="text-[13px] font-medium text-black">正在合成...</div>
              <div className="w-full h-1 bg-[#ebebeb] rounded-full overflow-hidden">
                <div className="h-full bg-black rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(progress * 2, 95)}%` }} />
              </div>
            </div>
          ) : isPlaying ? (
            <div className="text-[13px] font-medium text-[var(--color-dark-gray)]">正在播放</div>
          ) : audioUrl ? (
            <div className="text-[13px] text-[var(--color-dark-gray)]">合成完成</div>
          ) : (
            <div className="text-[13px] text-[var(--color-warm-gray)]">等待合成</div>
          )}
        </div>

        {audioUrl && onDownload && (
          <button onClick={onDownload}
            className="p-2 rounded-full text-[var(--color-warm-gray)] hover:text-black hover:bg-[#f5f5f5] transition-all"
            title="下载">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
          </button>
        )}
      </div>

      {error && (
        <div className="px-3 py-2 rounded-[10px] bg-red-50 border border-red-100 text-[13px] text-red-600">
          {error}
        </div>
      )}
    </div>
  );
}
