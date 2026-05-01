'use client';

import { useState, useCallback } from 'react';
import { useAudioStream } from './useAudioStream';
import { credFetch } from '@/lib/credentials';
import type { TTSRequest, AudioParams } from '@/types';

export function useTTS() {
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const audioStream = useAudioStream();

  const synthesize = useCallback(
    async (text: string, speaker: string, audioParams: AudioParams, model?: string) => {
      setIsSynthesizing(true);
      audioStream.stop();

      try {
        const req: TTSRequest = {
          text,
          speaker,
          audio_params: audioParams,
          ...(model && { model }),
        };

        const response = await credFetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(req),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `请求失败: ${response.status}`);
        }

        await audioStream.startStream(response, audioParams.format);
      } catch (error) {
        setStateFromError(error);
      } finally {
        setIsSynthesizing(false);
      }
    },
    [audioStream]
  );

  function setStateFromError(error: unknown) {
    const msg = error instanceof Error ? error.message : '合成失败';
    // Access internal state setter via audioStream
    audioStream.stop();
    // We'll handle error display via a workaround
    console.error('TTS Error:', msg);
  }

  return {
    isSynthesizing,
    ...audioStream,
    synthesize,
  };
}
