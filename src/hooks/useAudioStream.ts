'use client';

import { useState, useCallback, useRef } from 'react';
import { base64ToUint8Array, mergeAudioChunks, createAudioBlob, createAudioURL, revokeAudioURL } from '@/lib/audio-decoder';

interface AudioStreamState {
  isPlaying: boolean;
  isStreaming: boolean;
  audioUrl: string | null;
  error: string | null;
  progress: number;
}

export function useAudioStream() {
  const [state, setState] = useState<AudioStreamState>({
    isPlaying: false,
    isStreaming: false,
    audioUrl: null,
    error: null,
    progress: 0,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chunksRef = useRef<Uint8Array[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const startStream = useCallback(async (response: Response, format: string) => {
    abortRef.current = new AbortController();
    chunksRef.current = [];
    setState((prev) => ({ ...prev, isStreaming: true, error: null, audioUrl: null, progress: 0 }));

    try {
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            if (parsed.error) {
              setState((prev) => ({ ...prev, error: parsed.error, isStreaming: false }));
              return;
            }
            if (parsed.audio) {
              chunksRef.current.push(base64ToUint8Array(parsed.audio));
              setState((prev) => ({ ...prev, progress: prev.progress + 1 }));
            }
          } catch {
            // skip incomplete lines
          }
        }
      }

      if (chunksRef.current.length > 0) {
        const merged = mergeAudioChunks(chunksRef.current);
        const blob = createAudioBlob(merged, format);
        const url = createAudioURL(blob);
        setState((prev) => ({ ...prev, audioUrl: url, isStreaming: false }));
      } else {
        setState((prev) => ({ ...prev, isStreaming: false, error: '未收到音频数据' }));
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        setState((prev) => ({
          ...prev,
          isStreaming: false,
          error: error instanceof Error ? error.message : '音频流处理失败',
        }));
      }
    }
  }, []);

  const play = useCallback(() => {
    if (!state.audioUrl) return;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(state.audioUrl);
    audio.onplay = () => setState((prev) => ({ ...prev, isPlaying: true }));
    audio.onended = () => setState((prev) => ({ ...prev, isPlaying: false }));
    audio.onerror = () => {
      setState((prev) => ({ ...prev, isPlaying: false, error: '音频播放失败' }));
    };
    audioRef.current = audio;
    audio.play();
  }, [state.audioUrl]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setState((prev) => ({ ...prev, isPlaying: false }));
  }, []);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (state.audioUrl) {
      revokeAudioURL(state.audioUrl);
    }
    setState({ isPlaying: false, isStreaming: false, audioUrl: null, error: null, progress: 0 });
  }, [state.audioUrl]);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    stop();
  }, [stop]);

  return { ...state, startStream, play, pause, stop, abort };
}
