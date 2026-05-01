'use client';

import { useState, useCallback, useRef } from 'react';
import { fileToBase64, getAudioFormat } from '@/lib/voice-clone-client';
import { credFetch } from '@/lib/credentials';
import type { VoiceCloneTrainResponse } from '@/types';
import { VoiceCloneStatus } from '@/types';

interface VoiceCloneState {
  isTraining: boolean;
  isQuerying: boolean;
  trainResult: VoiceCloneTrainResponse | null;
  queryResult: VoiceCloneTrainResponse | null;
  error: string | null;
  uploadProgress: number;
}

export function useVoiceClone() {
  const [state, setState] = useState<VoiceCloneState>({
    isTraining: false,
    isQuerying: false,
    trainResult: null,
    queryResult: null,
    error: null,
    uploadProgress: 0,
  });

  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const query = useCallback(async (speakerId: string) => {
    setState((prev) => ({ ...prev, isQuerying: true, error: null }));

    try {
      const response = await credFetch('/api/voice-clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'query', speaker_id: speakerId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `查询失败: ${response.status}`);
      }

      const result: VoiceCloneTrainResponse = await response.json();
      setState((prev) => ({ ...prev, queryResult: result, isQuerying: false }));
      return result;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isQuerying: false,
        error: error instanceof Error ? error.message : '查询失败',
      }));
      return null;
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(
    (speakerId: string) => {
      stopPolling();
      pollRef.current = setInterval(async () => {
        const result = await query(speakerId);
        if (
          result &&
          (result.status === VoiceCloneStatus.Success ||
            result.status === VoiceCloneStatus.Active ||
            result.status === VoiceCloneStatus.Failed ||
            result.status === VoiceCloneStatus.NotFound)
        ) {
          stopPolling();
        }
      }, 5000);
    },
    [query, stopPolling]
  );

  const train = useCallback(
    async (speakerId: string, file: File, language?: number, demoText?: string) => {
      setState((prev) => ({ ...prev, isTraining: true, error: null, trainResult: null, uploadProgress: 0 }));

      try {
        // 读取文件为 base64
        const base64 = await fileToBase64(file);
        const format = getAudioFormat(file.name);

        setState((prev) => ({ ...prev, uploadProgress: 50 }));

        const response = await credFetch('/api/voice-clone', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'train',
            speaker_id: speakerId,
            audio: { data: base64, format },
            language,
            extra_params: demoText ? { demo_text: demoText } : undefined,
          }),
        });

        setState((prev) => ({ ...prev, uploadProgress: 100 }));

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `训练请求失败: ${response.status}`);
        }

        const result: VoiceCloneTrainResponse = await response.json();

        if (result.code && result.code !== 0) {
          throw new Error(result.message || `训练失败，错误码: ${result.code}`);
        }

        setState((prev) => ({ ...prev, trainResult: result, isTraining: false }));

        // 自动开始轮询状态
        if (result.status === VoiceCloneStatus.Training) {
          startPolling(speakerId);
        }

        return result;
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isTraining: false,
          error: error instanceof Error ? error.message : '训练失败',
        }));
        return null;
      }
    },
    [startPolling]
  );

  const reset = useCallback(() => {
    stopPolling();
    setState({
      isTraining: false,
      isQuerying: false,
      trainResult: null,
      queryResult: null,
      error: null,
      uploadProgress: 0,
    });
  }, [stopPolling]);

  return { ...state, train, query, startPolling, stopPolling, reset };
}
