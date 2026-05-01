'use client';

import { VoiceClonePanel } from '@/components/VoiceClonePanel';

export default function VoiceClonePage() {
  return (
    <div className="flex-1">
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10"
        style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="max-w-3xl mx-auto px-6 py-4">
          <h2 className="text-[20px] font-semibold text-black tracking-tight">声音复刻</h2>
          <p className="text-[14px] text-[var(--color-warm-gray)] mt-0.5">上传音频训练自定义音色</p>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-6 py-6">
        <div className="bg-white rounded-[16px] p-6 border border-[var(--color-border-light)]"
          style={{ boxShadow: 'var(--shadow-card)' }}>
          <VoiceClonePanel />
        </div>
      </main>
    </div>
  );
}
