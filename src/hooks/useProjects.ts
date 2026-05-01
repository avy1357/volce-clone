'use client';

import { useState, useCallback, useEffect } from 'react';
import type { Project, AudioParams } from '@/types';

const STORAGE_KEY = 'voice-clone-projects';
const ACTIVE_PROJECT_KEY = 'voice-clone-active-project';

function createDefaultProject(name: string): Project {
  return {
    id: crypto.randomUUID(),
    name,
    description: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    settings: {
      speaker: 'saturn_zh_female_qingxin',
      audioParams: {
        format: 'mp3',
        sample_rate: 24000,
        speech_rate: 0,
        loudness_rate: 0,
      },
    },
  };
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setProjects(JSON.parse(stored));
      }
      const activeId = localStorage.getItem(ACTIVE_PROJECT_KEY);
      if (activeId) {
        setActiveProjectId(activeId);
      }
    } catch {
      // ignore
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const persist = useCallback((updated: Project[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }, []);

  const createProject = useCallback(
    (name: string, description?: string) => {
      const project = createDefaultProject(name);
      if (description) project.description = description;
      setProjects((prev) => {
        const updated = [...prev, project];
        persist(updated);
        return updated;
      });
      return project;
    },
    [persist]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => {
        const updated = prev.filter((p) => p.id !== id);
        persist(updated);
        return updated;
      });
      setActiveProjectId((prev) => {
        if (prev === id) {
          localStorage.removeItem(ACTIVE_PROJECT_KEY);
          return null;
        }
        return prev;
      });
    },
    [persist]
  );

  const getProject = useCallback(
    (id: string) => {
      return projects.find((p) => p.id === id) ?? null;
    },
    [projects]
  );

  const updateProject = useCallback(
    (id: string, updates: Partial<Pick<Project, 'name' | 'description' | 'settings'>>) => {
      setProjects((prev) => {
        const updated = prev.map((p) =>
          p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
        );
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const handleSetActiveProjectId = useCallback((id: string) => {
    setActiveProjectId(id);
    try {
      localStorage.setItem(ACTIVE_PROJECT_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  return {
    projects,
    activeProjectId,
    isLoaded,
    createProject,
    deleteProject,
    getProject,
    updateProject,
    setActiveProjectId: handleSetActiveProjectId,
  };
}
