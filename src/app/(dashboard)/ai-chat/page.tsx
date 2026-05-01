'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { credFetch } from '@/lib/credentials';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const AVAILABLE_MODELS = [
  { value: 'doubao-seed-2-0-pro-260215', label: '豆包种子 2.0 专业版 (260215)' },
  { value: 'doubao-seed-2-0-lite-260215', label: '豆包种子 2.0 轻量版 (260215)' },
  { value: 'doubao-seed-2-0-mini-260215', label: '豆包种子 2.0 迷你版 (260215)' },
  { value: 'doubao-seed-character-251128', label: '豆包种子角色 (251128)' },
  { value: 'doubao-seed-1-8-251228', label: '豆包种子 1.8 (251228)' },
  { value: 'doubao-seed-1-6-251015', label: '豆包种子 1.6 (251015)' },
  { value: 'doubao-seed-1-6-lite-251015', label: '豆包种子 1.6 轻量版 (251015)' },
];

export default function AIChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('ai-chat-model') || AVAILABLE_MODELS[0].value;
    }
    return AVAILABLE_MODELS[0].value;
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 保存模型选择到localStorage
  useEffect(() => {
    localStorage.setItem('ai-chat-model', selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setInput('');
    setError(null);
    const userMsg: Message = { role: 'user', content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await credFetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          model: selectedModel
        }),
      });

      const data = await response.json();
      if (data.error) {
        setError(data.error);
        return;
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : '请求失败');
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, selectedModel]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSendToTTS = useCallback((text: string) => {
    sessionStorage.setItem('tts_text_from_chat', text);
    router.push('/projects');
  }, [router]);

  const lastAssistantMsg = [...messages].reverse().find(m => m.role === 'assistant');

  return (
    <div className="flex flex-col h-screen">
      {/* 头部 */}
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10"
        style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#f5f5f5] flex items-center justify-center">
            <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[16px] font-semibold text-black tracking-tight">AI 对话</h2>
            <p className="text-[11px] text-[var(--color-warm-gray)]">生成文本后可一键发送到语音合成</p>
          </div>
          
          {/* 模型选择器 */}
          <div className="flex items-center gap-2">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[var(--color-border-light)] text-[12px] text-black bg-[#f5f5f5] focus:border-black/20 focus:bg-white outline-none transition-all cursor-pointer"
            >
              {AVAILABLE_MODELS.map(model => (
                <option key={model.value} value={model.value}>
                  {model.label}
                </option>
              ))}
            </select>
          </div>
          
          {lastAssistantMsg && (
            <button type="button" onClick={() => handleSendToTTS(lastAssistantMsg.content)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-black text-white text-[13px] font-medium hover:bg-[#333] transition-all shrink-0"
              style={{ boxShadow: 'var(--shadow-button)' }}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
              </svg>
              发送到语音合成
            </button>
          )}
        </div>
      </div>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-[#f5f5f5] flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-[var(--color-warm-gray)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
              </div>
              <h3 className="text-[16px] font-semibold text-black mb-2">开始对话</h3>
              <p className="text-[14px] text-[var(--color-warm-gray)] max-w-sm">
                输入任何问题，AI 生成文本后可一键发送到语音合成
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-[14px] px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-black text-white'
                  : 'bg-[#f5f5f5] text-black'
              }`}>
                <div className="text-[14px] whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-black/5">
                    <button type="button" onClick={() => handleSendToTTS(msg.content)}
                      className="flex items-center gap-1 text-[11px] text-[var(--color-warm-gray)] hover:text-black transition-colors">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                      </svg>
                      语音合成
                    </button>
                    <button type="button" onClick={() => {
                      navigator.clipboard.writeText(msg.content);
                    }}
                      className="flex items-center gap-1 text-[11px] text-[var(--color-warm-gray)] hover:text-black transition-colors">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                      </svg>
                      复制
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[#f5f5f5] rounded-[14px] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[var(--color-warm-gray)] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-[var(--color-warm-gray)] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-[var(--color-warm-gray)] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="px-4 py-3 rounded-[10px] bg-red-50 border border-red-100 text-[13px] text-red-600">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 输入区域 */}
      <div className="border-t bg-white" style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入你的问题..."
                rows={1}
                className="w-full px-4 py-3 rounded-[14px] border border-[var(--color-border-light)] text-[14px] text-black placeholder:text-[var(--color-warm-gray)] bg-[#f5f5f5] focus:border-black/20 focus:bg-white outline-none transition-all resize-none"
                style={{ boxShadow: 'var(--shadow-inset)', minHeight: '48px', maxHeight: '120px' }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                }}
              />
            </div>
            <button type="button" onClick={handleSend} disabled={!input.trim() || isLoading}
              className="p-3 rounded-full bg-black text-white hover:bg-[#333] disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0"
              style={{ boxShadow: 'var(--shadow-button)' }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
