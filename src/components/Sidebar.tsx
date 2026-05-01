'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useProjects } from '@/hooks/useProjects';
import { ConfigPanel } from './ConfigPanel';

export function Sidebar() {
  const pathname = usePathname();
  const { projects } = useProjects();
  const [configOpen, setConfigOpen] = useState(false);

  const isProjectsPage = pathname === '/projects';
  const isAIChatPage = pathname === '/ai-chat';
  const isInsideProject = pathname.startsWith('/p/');

  // 提取当前项目 ID
  const currentProjectId = isInsideProject
    ? pathname.split('/')[2]
    : null;
  const currentProject = currentProjectId
    ? projects.find((p) => p.id === currentProjectId)
    : null;

  const isSynthPage = currentProjectId && pathname === `/p/${currentProjectId}`;
  const isClonePage = currentProjectId && pathname === `/p/${currentProjectId}/clone`;

  return (
    <aside className="w-[240px] min-h-screen bg-white border-r flex flex-col shrink-0"
      style={{ borderColor: 'var(--color-border-subtle)' }}>
      {/* Logo */}
      <div className="px-5 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <div>
            <h1 className="text-[15px] font-semibold text-black leading-tight tracking-tight">声韵世界</h1>
            <p className="text-[11px] text-[var(--color-warm-gray)] tracking-wide">AI 语音复刻平台</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-3 overflow-y-auto">
        {/* 项目入口 */}
        <div>
          <Link href="/projects"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[14px] font-medium transition-all ${
              isProjectsPage
                ? 'bg-[var(--color-warm-stone)] text-black'
                : 'text-[var(--color-dark-gray)] hover:bg-[#f5f5f5]'
            }`}
            style={isProjectsPage ? { boxShadow: 'var(--shadow-inset)' } : undefined}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061 0L9.5 7.75l2.12 2.12a1.5 1.5 0 010 2.122l-2.12 2.12a1.5 1.5 0 01-1.061 0L6.31 11.81a1.5 1.5 0 000-2.122l2.12-2.12z" />
            </svg>
            项目
          </Link>
        </div>

        {/* AI 对话 */}
        <div>
          <Link href="/ai-chat"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[14px] font-medium transition-all ${
              isAIChatPage
                ? 'bg-[var(--color-warm-stone)] text-black'
                : 'text-[var(--color-dark-gray)] hover:bg-[#f5f5f5]'
            }`}
            style={isAIChatPage ? { boxShadow: 'var(--shadow-inset)' } : undefined}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
            AI 对话
          </Link>
        </div>

        {/* 项目内子导航：AI对话 + 语音合成 + 声音复刻 */}
        {currentProject && (
          <div>
            <p className="px-3 py-1.5 text-[11px] font-medium text-[var(--color-warm-gray)] uppercase tracking-wider truncate">
              {currentProject.name}
            </p>
            <div className="space-y-0.5">
              {/* AI 对话 */}
              <Link href="/ai-chat"
                className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[14px] font-medium transition-all ${
                  isAIChatPage
                    ? 'bg-[var(--color-warm-stone)] text-black'
                    : 'text-[var(--color-dark-gray)] hover:bg-[#f5f5f5]'
                }`}
                style={isAIChatPage ? { boxShadow: 'var(--shadow-inset)' } : undefined}>
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
                AI 对话
              </Link>
              {/* 语音合成 */}
              <Link href={`/p/${currentProjectId}`}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[14px] font-medium transition-all ${
                  isSynthPage
                    ? 'bg-[var(--color-warm-stone)] text-black'
                    : 'text-[var(--color-dark-gray)] hover:bg-[#f5f5f5]'
                }`}
                style={isSynthPage ? { boxShadow: 'var(--shadow-inset)' } : undefined}>
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                </svg>
                语音合成
              </Link>
              {/* 声音复刻 */}
              <Link href={`/p/${currentProjectId}/clone`}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[14px] font-medium transition-all ${
                  isClonePage
                    ? 'bg-[var(--color-warm-stone)] text-black'
                    : 'text-[var(--color-dark-gray)] hover:bg-[#f5f5f5]'
                }`}
                style={isClonePage ? { boxShadow: 'var(--shadow-inset)' } : undefined}>
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                </svg>
                声音复刻
              </Link>
            </div>
          </div>
        )}

        {/* 项目列表（非项目内时显示） */}
        {!currentProject && projects.length > 0 && (
          <div>
            <p className="px-3 py-1.5 text-[11px] font-medium text-[var(--color-warm-gray)] uppercase tracking-wider">最近项目</p>
            <div className="space-y-0.5">
              {projects.slice(0, 8).map((project) => (
                <Link key={project.id} href={`/p/${project.id}`}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-[8px] text-[13px] text-[var(--color-dark-gray)] hover:bg-[#f5f5f5] transition-all truncate">
                  <svg className="w-3.5 h-3.5 shrink-0 text-[var(--color-warm-gray)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <span className="truncate">{project.name}</span>
                </Link>
              ))}
              {projects.length > 8 && (
                <Link href="/projects" className="block px-3 py-1.5 text-[12px] text-[var(--color-warm-gray)] hover:text-black transition-colors">
                  查看全部 ({projects.length})
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-3 border-t" style={{ borderColor: 'var(--color-border-subtle)' }}>
        <button type="button" onClick={() => setConfigOpen(true)}
          className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[14px] font-medium text-[var(--color-dark-gray)] hover:bg-[#f5f5f5] transition-all w-full">
          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          配置中心
        </button>
        <p className="px-3 pt-2 text-[11px] text-[var(--color-warm-gray)] tracking-wide">Powered by 火山引擎 TTS</p>
      </div>

      <ConfigPanel open={configOpen} onClose={() => setConfigOpen(false)} />
    </aside>
  );
}
