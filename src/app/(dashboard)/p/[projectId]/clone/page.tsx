'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { VoiceClonePanel } from '@/components/VoiceClonePanel';
import { useProjects } from '@/hooks/useProjects';

export default function ProjectClonePage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { getProject } = useProjects();
  const project = getProject(projectId);

  if (!project) return null;

  return (
    <div>
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10"
        style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-3">
          <Link href={`/p/${projectId}`} className="p-1.5 rounded-full hover:bg-[#f5f5f5] transition-all text-[var(--color-warm-gray)]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </Link>
          <div className="flex-1">
            <h2 className="text-[16px] font-semibold text-black tracking-tight">声音复刻</h2>
            <p className="text-[12px] text-[var(--color-warm-gray)]">{project.name}</p>
          </div>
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
