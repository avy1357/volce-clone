'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'volc_credentials';

interface Credentials {
  apiKey: string;
  arkApiKey: string;
  appId: string;
  ak: string;
  sk: string;
  at: string;
}

function loadCredentials(): Credentials {
  const empty: Credentials = { apiKey: '', arkApiKey: '', appId: '', ak: '', sk: '', at: '' };
  if (typeof window === 'undefined') return empty;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...empty, ...JSON.parse(stored) };
  } catch { /* ignore */ }
  return empty;
}

function saveCredentials(creds: Credentials) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(creds));
}

interface ConfigPanelProps {
  open: boolean;
  onClose: () => void;
  mandatory?: boolean;
}

export function ConfigPanel({ open, onClose, mandatory = false }: ConfigPanelProps) {
  const [creds, setCreds] = useState<Credentials>(loadCredentials);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) setCreds(loadCredentials());
  }, [open]);

  const update = useCallback((key: keyof Credentials, value: string) => {
    setCreds((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }, []);

  const handleSave = useCallback(() => {
    saveCredentials(creds);
    onClose();
  }, [creds, onClose]);

  const handleClear = useCallback(() => {
    const empty = { apiKey: '', arkApiKey: '', appId: '', ak: '', sk: '', at: '' };
    setCreds(empty);
    saveCredentials(empty);
    setSaved(false);
  }, []);

  if (!open) return null;

  const inputClass = "w-full px-3.5 py-2.5 rounded-[10px] border border-[var(--color-border-light)] text-[14px] text-black placeholder:text-[var(--color-warm-gray)] bg-white focus:border-black/20 outline-none transition-all font-mono text-[13px]";
  const labelClass = "text-[13px] font-medium text-black";
  const hintClass = "text-[11px] text-[var(--color-warm-gray)]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={mandatory ? undefined : onClose} />

      {/* 面板 */}
      <div className="relative w-full max-w-md mx-4 bg-white rounded-[var(--radius-section)] border border-[var(--color-border-light)] animate-fade-in"
        style={{ boxShadow: 'var(--shadow-card), var(--shadow-warm)' }}>

        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--color-border-subtle)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[10px] bg-[#f5f5f5] flex items-center justify-center">
              <svg className="w-4 h-4 text-[var(--color-dark-gray)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-black">配置中心</h3>
              <p className="text-[11px] text-[var(--color-warm-gray)]">火山引擎 API 凭据</p>
            </div>
          </div>
          {!mandatory && (
          <button type="button" onClick={onClose}
            className="p-1.5 rounded-full text-[var(--color-warm-gray)] hover:text-black hover:bg-[#f5f5f5] transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          )}
        </div>

        {/* 表单 */}
        <form className="px-6 py-5 space-y-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>

          {/* 豆包语音 API Key */}
          <div className="p-3 rounded-[10px] bg-[#f5f5f5] border border-[var(--color-border-light)]">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">推荐</span>
              <label className={labelClass}>豆包语音 API Key</label>
            </div>
            <input type="password" value={creds.apiKey} onChange={(e) => update('apiKey', e.target.value)}
              placeholder="豆包语音控制台 API Key" autoComplete="off"
              className={inputClass}
              style={{ boxShadow: 'var(--shadow-inset)' }} />
            <p className={hintClass}>用于语音合成和声音复刻</p>
          </div>

          {/* 火山方舟 API Key */}
          <div className="p-3 rounded-[10px] bg-[#f5f5f5] border border-[var(--color-border-light)]">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">AI 对话</span>
              <label className={labelClass}>火山方舟 API Key</label>
            </div>
            <input type="password" value={creds.arkApiKey} onChange={(e) => update('arkApiKey', e.target.value)}
              placeholder="火山方舟控制台 API Key" autoComplete="off"
              className={inputClass}
              style={{ boxShadow: 'var(--shadow-inset)' }} />
            <p className={hintClass}>用于 AI 对话（豆包大模型）</p>
          </div>

          {/* 火山引擎 AK/SK */}
          <div className="p-3 rounded-[10px] bg-[#f5f5f5] border border-[var(--color-border-light)]">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">音色管理</span>
              <label className={labelClass}>火山引擎 AK/SK</label>
            </div>
            <input type="text" value={creds.appId} onChange={(e) => update('appId', e.target.value)}
              placeholder="App ID" autoComplete="off"
              className={inputClass}
              style={{ boxShadow: 'var(--shadow-inset)', marginBottom: '8px' }} />
            <input type="password" value={creds.ak} onChange={(e) => update('ak', e.target.value)}
              placeholder="Access Key (AK)" autoComplete="off"
              className={inputClass}
              style={{ boxShadow: 'var(--shadow-inset)', marginBottom: '8px' }} />
            <input type="password" value={creds.sk} onChange={(e) => update('sk', e.target.value)}
              placeholder="Secret Key (SK)" autoComplete="off"
              className={inputClass}
              style={{ boxShadow: 'var(--shadow-inset)' }} />
            <p className={hintClass}>用于音色查询和管理</p>
          </div>
        </form>

        {/* 底部按钮 */}
        <div className="flex items-center justify-between px-6 py-4 border-t" style={{ borderColor: 'var(--color-border-subtle)' }}>
          <button type="button" onClick={handleClear}
            className="px-3 py-2 rounded-full text-[13px] font-medium text-[var(--color-warm-gray)] hover:text-red-500 hover:bg-red-50 transition-all">
            清除配置
          </button>
          <div className="flex items-center gap-2">
            {saved && (
              <span className="text-[12px] text-emerald-600 animate-fade-in">✓ 已保存</span>
            )}
            <button type="button" onClick={handleSave}
              className="px-5 py-2 rounded-full bg-black text-white text-[13px] font-medium hover:bg-[#333] transition-all"
              style={{ boxShadow: 'var(--shadow-button)' }}>
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 从 localStorage 读取凭据，用于请求时传递给后端 */
export function getStoredCredentials(): Credentials {
  return loadCredentials();
}
