'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const STORAGE_KEY = 'volc_credentials';

function hasCredentials(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const creds = JSON.parse(stored);
      // 新版：只需 API Key；旧版：需 App ID + AK + SK
      return !!(creds.apiKey || (creds.appId && creds.ak && creds.sk));
    }
  } catch { /* ignore */ }
  return false;
}

const features = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
      </svg>
    ),
    title: '语音合成',
    desc: '基于火山引擎大模型，将文本转化为自然流畅的语音，支持多种音色和情感表达。',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
      </svg>
    ),
    title: '声音复刻',
    desc: '上传一段音频样本，AI 自动学习声音特征，快速克隆专属音色。',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M12 17.25h8.25" />
      </svg>
    ),
    title: 'AI 智能分词',
    desc: '智能识别文本语义边界，精准分词标注，让语音合成更加自然。',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
      </svg>
    ),
    title: '精细控制',
    desc: '语速、音量、情感、音频格式，全方位参数调节，打造理想语音效果。',
  },
];

const steps = [
  { num: '01', title: '创建项目', desc: '新建一个项目空间，管理你的语音合成任务。' },
  { num: '02', title: '输入文本', desc: '输入或粘贴需要转换的文本内容。' },
  { num: '03', title: '选择音色', desc: '从预设音色中选择，或使用复刻的自定义音色。' },
  { num: '04', title: '生成语音', desc: '一键合成，实时试听，支持下载。' },
];

export default function Home() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) return null;

  return (
    <div className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-[-120px] left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-[0.035] bg-black blur-[100px]" />
          <div className="absolute bottom-[-200px] right-[-100px] w-[400px] h-[400px] rounded-full opacity-[0.025] bg-black blur-[80px]" />
        </div>

        <div className="max-w-3xl mx-auto px-6 pt-24 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-warm-stone)] mb-8"
            style={{ boxShadow: 'var(--shadow-inset)' }}>
            <div className="w-4 h-4 rounded-full bg-black flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <span className="text-[12px] font-medium text-[var(--color-dark-gray)] tracking-wide">AI 语音复刻平台</span>
          </div>

          <h1 className="text-[48px] font-semibold text-black leading-[1.1] tracking-tight mb-5">
            声韵世界
          </h1>
          <p className="text-[18px] text-[var(--color-dark-gray)] leading-relaxed max-w-xl mx-auto mb-10">
            用 AI 重新定义声音。输入文字，即刻生成自然流畅的语音，<br className="hidden sm:block" />
            或复刻你想要的任何声音。
          </p>

          <div className="flex items-center justify-center gap-3">
            <button onClick={() => {
              if (hasCredentials()) {
                router.push('/projects');
              } else {
                router.push('/init');
              }
            }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-black text-white text-[14px] font-medium hover:bg-[#333] transition-all"
              style={{ boxShadow: 'var(--shadow-button)' }}>
              开始使用
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>
            <a href="#features"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[14px] font-medium text-[var(--color-dark-gray)] hover:bg-[#f5f5f5] transition-all border border-[var(--color-border-light)]">
              了解更多
            </a>
          </div>

          <div className="flex items-end justify-center gap-[3px] mt-14 h-8">
            {Array.from({ length: 32 }).map((_, i) => {
              const h = Math.sin(i * 0.4) * 12 + 14;
              return (
                <div
                  key={i}
                  className="w-[2px] rounded-full bg-black/[0.08]"
                  style={{ height: `${h}px` }}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 功能特性 */}
      <section id="features" className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-[28px] font-semibold text-black tracking-tight mb-3">核心能力</h2>
          <p className="text-[15px] text-[var(--color-warm-gray)]">强大而简洁，让语音合成触手可及</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-6 rounded-[var(--radius-section)] bg-white border border-[var(--color-border-light)] hover:border-black/10 transition-all"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div className="w-10 h-10 rounded-[12px] bg-[var(--color-warm-stone)] flex items-center justify-center mb-4 text-black">
                {f.icon}
              </div>
              <h3 className="text-[16px] font-semibold text-black mb-1.5">{f.title}</h3>
              <p className="text-[14px] text-[var(--color-dark-gray)] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 使用流程 */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-[28px] font-semibold text-black tracking-tight mb-3">简单四步</h2>
          <p className="text-[15px] text-[var(--color-warm-gray)]">从文本到语音，只需几秒</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s) => (
            <div
              key={s.num}
              className="relative p-5 rounded-[var(--radius-section)] bg-white border border-[var(--color-border-light)] transition-all"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <span className="text-[32px] font-semibold text-black/[0.06] leading-none block mb-3">{s.num}</span>
              <h3 className="text-[15px] font-semibold text-black mb-1">{s.title}</h3>
              <p className="text-[13px] text-[var(--color-dark-gray)] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 底部 CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <div className="relative overflow-hidden rounded-[var(--radius-section)] bg-black p-10 sm:p-14 text-center">
          <div className="absolute top-[-60px] right-[-60px] w-[200px] h-[200px] rounded-full bg-white/[0.03] blur-[60px]" />
          <div className="absolute bottom-[-40px] left-[-40px] w-[160px] h-[160px] rounded-full bg-white/[0.03] blur-[50px]" />

          <div className="relative">
            <h2 className="text-[28px] sm:text-[32px] font-semibold text-white tracking-tight mb-3">
              准备好了吗？
            </h2>
            <p className="text-[15px] text-white/60 mb-8 max-w-md mx-auto">
              立即创建项目，体验 AI 语音合成的魅力。
            </p>
            <button onClick={() => {
              if (hasCredentials()) {
                router.push('/projects');
              } else {
                router.push('/init');
              }
            }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black text-[14px] font-medium hover:bg-white/90 transition-all"
              style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.1), 0 4px 12px rgba(0,0,0,0.3)' }}>
              开始使用
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t" style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="max-w-4xl mx-auto px-6 py-6 flex items-center justify-between">
          <p className="text-[12px] text-[var(--color-warm-gray)]">声韵世界 &copy; {new Date().getFullYear()}</p>
          <p className="text-[12px] text-[var(--color-warm-gray)]">Powered by 火山引擎 TTS</p>
        </div>
      </footer>
    </div>
  );
}
