'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProjects } from '@/hooks/useProjects';

export default function ProjectsPage() {
  const router = useRouter();
  const { projects, createProject, deleteProject, setActiveProjectId } = useProjects();
  const [newName, setNewName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = () => {
    if (!newName.trim()) return;
    const project = createProject(newName.trim());
    setNewName('');
    setIsCreating(false);
    router.push(`/p/${project.id}`);
  };

  const handleOpen = (id: string) => {
    setActiveProjectId(id);
    router.push(`/p/${id}`);
  };

  return (
    <div className="flex-1">
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10"
        style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-[20px] font-semibold text-black tracking-tight">项目</h2>
            <p className="text-[14px] text-[var(--color-warm-gray)] mt-0.5">管理你的语音合成项目</p>
          </div>
          <button type="button" onClick={() => setIsCreating(true)}
            className="px-4 py-2 rounded-full bg-black text-white text-[13px] font-medium hover:bg-[#333] transition-all"
            style={{ boxShadow: 'var(--shadow-button)' }}>
            + 新建项目
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-6">
        {/* 新建项目表单 */}
        {isCreating && (
          <div className="mb-6 p-5 rounded-[16px] bg-white border border-[var(--color-border-light)] animate-fade-in"
            style={{ boxShadow: 'var(--shadow-card)' }}>
            <h3 className="text-[14px] font-medium text-black mb-3">新建项目</h3>
            <div className="flex gap-3">
              <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                placeholder="项目名称" autoFocus
                className="flex-1 px-3.5 py-2.5 rounded-[10px] border border-[var(--color-border-light)] text-[14px] text-black placeholder:text-[var(--color-warm-gray)] bg-white focus:border-black/20 outline-none transition-all"
                style={{ boxShadow: 'var(--shadow-inset)' }} />
              <button type="button" onClick={handleCreate} disabled={!newName.trim()}
                className="px-4 py-2.5 rounded-full bg-black text-white text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-all"
                style={{ boxShadow: 'var(--shadow-button)' }}>
                创建
              </button>
              <button type="button" onClick={() => { setIsCreating(false); setNewName(''); }}
                className="px-4 py-2.5 rounded-full text-[13px] font-medium text-[var(--color-dark-gray)] hover:bg-[#f5f5f5] transition-all">
                取消
              </button>
            </div>
          </div>
        )}

        {/* 项目列表 */}
        {projects.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 rounded-full bg-[#f5f5f5] flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-[var(--color-warm-gray)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061 0L9.5 7.75l2.12 2.12a1.5 1.5 0 010 2.122l-2.12 2.12a1.5 1.5 0 01-1.061 0L6.31 11.81a1.5 1.5 0 000-2.122l2.12-2.12z" />
              </svg>
            </div>
            <p className="text-[14px] text-[var(--color-dark-gray)] mb-1">暂无项目</p>
            <p className="text-[13px] text-[var(--color-warm-gray)]">点击「新建项目」开始</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {projects.map((project) => (
              <div key={project.id}
                onClick={() => handleOpen(project.id)}
                className="group p-4 rounded-[16px] bg-white border border-[var(--color-border-light)] cursor-pointer hover:border-black/15 transition-all"
                style={{ boxShadow: 'var(--shadow-card)' }}>
                <div className="flex items-start justify-between mb-2">
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--color-warm-stone)] flex items-center justify-center">
                    <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); deleteProject(project.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full text-[var(--color-warm-gray)] hover:text-red-500 hover:bg-red-50 transition-all">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
                <h3 className="text-[14px] font-medium text-black mb-0.5 truncate">{project.name}</h3>
                {project.description && (
                  <p className="text-[12px] text-[var(--color-warm-gray)] truncate">{project.description}</p>
                )}
                <p className="text-[11px] text-[var(--color-warm-gray)] mt-2">
                  {new Date(project.updatedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
