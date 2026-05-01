'use client';

import type { AudioParams } from '@/types';

interface AudioControlsProps {
  params: AudioParams;
  onChange: (params: AudioParams) => void;
}

export function AudioControls({ params, onChange }: AudioControlsProps) {
  const update = (partial: Partial<AudioParams>) => {
    onChange({ ...params, ...partial });
  };

  return (
    <div className="space-y-4 p-5 rounded-[16px] bg-white border border-[var(--color-border-light)]"
      style={{ boxShadow: 'var(--shadow-card)' }}>
      <h3 className="text-[14px] font-medium text-black">音频参数</h3>
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-[12px]">
            <span className="text-[var(--color-dark-gray)]">语速</span>
            <span className="text-[var(--color-warm-gray)] tabular-nums">{params.speech_rate > 0 ? `+${params.speech_rate}` : params.speech_rate}</span>
          </div>
          <input type="range" min={-50} max={100} value={params.speech_rate}
            onChange={(e) => update({ speech_rate: Number(e.target.value) })}
            className="w-full" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-[12px]">
            <span className="text-[var(--color-dark-gray)]">音量</span>
            <span className="text-[var(--color-warm-gray)] tabular-nums">{params.loudness_rate > 0 ? `+${params.loudness_rate}` : params.loudness_rate}</span>
          </div>
          <input type="range" min={-50} max={100} value={params.loudness_rate}
            onChange={(e) => update({ loudness_rate: Number(e.target.value) })}
            className="w-full" />
        </div>
        <div className="space-y-2">
          <span className="text-[12px] text-[var(--color-dark-gray)]">情感</span>
          <div className="flex gap-1.5 flex-wrap">
            {['', 'happy', 'sad', 'angry', 'fearful', 'surprised'].map((emotion) => {
              const isActive = params.emotion === emotion;
              return (
                <button key={emotion}
                  onClick={() => update({ emotion: emotion || undefined, emotion_scale: emotion ? 4 : undefined })}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                    isActive
                      ? 'bg-black text-white'
                      : 'bg-[#f5f5f5] text-[var(--color-dark-gray)] hover:bg-[#ebebeb]'
                  }`}>
                  {emotion === '' ? '默认' : { happy: '开心', sad: '悲伤', angry: '愤怒', fearful: '恐惧', surprised: '惊讶' }[emotion]}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-2">
          <span className="text-[12px] text-[var(--color-dark-gray)]">格式</span>
          <div className="flex gap-1.5">
            {(['mp3', 'pcm', 'ogg_opus'] as const).map((format) => {
              const isActive = params.format === format;
              return (
                <button key={format}
                  onClick={() => update({ format })}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                    isActive
                      ? 'bg-black text-white'
                      : 'bg-[#f5f5f5] text-[var(--color-dark-gray)] hover:bg-[#ebebeb]'
                  }`}>
                  {format === 'ogg_opus' ? 'OGG' : format.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
