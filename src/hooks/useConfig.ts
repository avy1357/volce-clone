'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'volc_credentials';

export interface Credentials {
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

export function useConfig() {
  const [config, setConfig] = useState<Credentials>(loadCredentials);

  useEffect(() => {
    setConfig(loadCredentials());
    const handleStorage = () => setConfig(loadCredentials());
    window.addEventListener('storage', handleStorage);
    const interval = setInterval(handleStorage, 1000);
    return () => {
      window.removeEventListener('storage', handleStorage);
      clearInterval(interval);
    };
  }, []);

  return { config, refresh: () => setConfig(loadCredentials()) };
}
