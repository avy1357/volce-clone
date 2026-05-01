import type {
  VoiceCloneTrainRequest,
  VoiceCloneTrainResponse,
  VoiceCloneQueryRequest,
  VoiceCloneQueryResponse,
} from '@/types';

// 火山引擎声音复刻 V3 API 端点
const VOICE_CLONE_API = 'https://openspeech.bytedance.com/api/v3/tts/voice_clone';
const GET_VOICE_API = 'https://openspeech.bytedance.com/api/v3/tts/get_voice';
const UPGRADE_VOICE_API = 'https://openspeech.bytedance.com/api/v3/tts/upgrade_voice';

export interface VoiceCloneClientConfig {
  appKey: string;
  accessKey: string;
}

/**
 * 创建声音复刻请求头
 * 使用 Authorization: Bearer API_KEY 格式
 */
export function createVoiceCloneHeaders(config: VoiceCloneClientConfig): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${config.appKey}`,
    'X-Api-Request-Id': crypto.randomUUID(),
  };
}

/**
 * 提交声音复刻训练
 */
export async function trainVoiceClone(
  config: VoiceCloneClientConfig,
  req: VoiceCloneTrainRequest
): Promise<VoiceCloneTrainResponse> {
  const headers = createVoiceCloneHeaders(config);
  const response = await fetch(VOICE_CLONE_API, {
    method: 'POST',
    headers,
    body: JSON.stringify(req),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      (errorData as { message?: string }).message || `训练请求失败: ${response.status}`
    );
  }

  return response.json();
}

/**
 * 查询声音复刻状态
 */
export async function getVoiceCloneStatus(
  config: VoiceCloneClientConfig,
  req: VoiceCloneQueryRequest
): Promise<VoiceCloneQueryResponse> {
  const headers = createVoiceCloneHeaders(config);
  const response = await fetch(GET_VOICE_API, {
    method: 'POST',
    headers,
    body: JSON.stringify(req),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      (errorData as { message?: string }).message || `查询请求失败: ${response.status}`
    );
  }

  return response.json();
}

/**
 * 升级复刻音色为统一管理音色
 */
export async function upgradeVoiceClone(
  config: VoiceCloneClientConfig,
  speakerId: string
): Promise<VoiceCloneQueryResponse> {
  const headers = createVoiceCloneHeaders(config);
  const response = await fetch(UPGRADE_VOICE_API, {
    method: 'POST',
    headers,
    body: JSON.stringify({ speaker_id: speakerId }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      (errorData as { message?: string }).message || `升级音色失败: ${response.status}`
    );
  }

  return response.json();
}

/**
 * 将 File 转为 base64
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // 去掉 data:audio/xxx;base64, 前缀
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

/**
 * 从文件名获取音频格式
 */
export function getAudioFormat(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  return ext;
}
