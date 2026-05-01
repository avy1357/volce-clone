'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProjects } from '@/hooks/useProjects';

export default function ProjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const { getProject, setActiveProjectId, isLoaded } = useProjects();

  useEffect(() => {
    if (!isLoaded) return;
    const project = getProject(projectId);
    if (!project) {
      router.push('/projects');
      return;
    }
    setActiveProjectId(projectId);
  }, [projectId, getProject, setActiveProjectId, router, isLoaded]);

  if (!isLoaded) return null;

  return (
    <div className="flex-1">
      {children}
    </div>
  );
}
