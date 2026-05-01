'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConfigPanel } from '@/components/ConfigPanel';

export default function InitPage() {
  const router = useRouter();
  const [open, setOpen] = useState(true);

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => {
      router.push('/projects');
    }, 300);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5]">
      <div className="w-full max-w-md p-6">
        <div className="bg-white rounded-[16px] p-8 border border-[var(--color-border-light)]"
          style={{ boxShadow: 'var(--shadow-card)' }}>
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-[#f5f5f5] flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a3 3 0 11-6 0 3 3 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-[20px] font-semibold text-black mb-2">欢迎使用语音复刻应用</h1>
            <p className="text-[14px] text-[var(--color-warm-gray)] mb-6">
              首次使用需要配置火山引擎 API 凭据
            </p>
          </div>

          <ConfigPanel open={open} onClose={handleClose} mandatory />
        </div>
      </div>
    </div>
  );
}
