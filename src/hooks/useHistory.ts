'use client';

import { useState, useCallback, useEffect } from 'react';
import type { HistoryItem, AudioParams } from '@/types';

const STORAGE_KEY = 'voice-clone-history';
const MAX_HISTORY = 50;

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  const addItem = useCallback(
    (text: string, speaker: string, audioParams: AudioParams) => {
      const item: HistoryItem = {
        id: crypto.randomUUID(),
        text,
        speaker,
        audioParams,
        createdAt: Date.now(),
      };
      setHistory((prev) => {
        const updated = [item, ...prev].slice(0, MAX_HISTORY);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* ignore */ }
        return updated;
      });
    },
    []
  );

  const removeItem = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* ignore */ }
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }, []);

  return { history, addItem, removeItem, clearHistory };
}
