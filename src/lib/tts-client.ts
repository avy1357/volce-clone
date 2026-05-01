import type { TTSRequest, TTSChunk } from '@/types';

const TTS_API_URL = 'https://openspeech.bytedance.com/api/v3/tts/unidirectional';

export interface TTSClientConfig {
  /** 新版控制台 API Key（推荐，优先使用） */
  apiKey?: string;
  /** 旧版控制台 App ID */
  appId?: string;
  /** 旧版控制台 Access Token */
  accessKey?: string;
  /** 资源 ID，如 seed-tts-2.0 / seed-icl-2.0 */
  resourceId: string;
}

export function createTTSRequest(
  req: TTSRequest,
  uid: string
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    user: { uid },
    req_params: {
      text: req.text,
      speaker: req.speaker,
      audio_params: {
        format: req.audio_params.format,
        sample_rate: req.audio_params.sample_rate,
        speech_rate: req.audio_params.speech_rate,
        loudness_rate: req.audio_params.loudness_rate,
        ...(req.audio_params.emotion && { emotion: req.audio_params.emotion }),
        ...(req.audio_params.emotion_scale && { emotion_scale: req.audio_params.emotion_scale }),
      },
      ...(req.model && { model: req.model }),
    },
  };
  return body;
}

export function createTTSHeaders(config: TTSClientConfig): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Api-Resource-Id': config.resourceId,
    'X-Api-Request-Id': crypto.randomUUID(),
  };

  // 新版控制台：使用 API Key 简化鉴权
  if (config.apiKey) {
    headers['X-Api-Key'] = config.apiKey;
  } else {
    // 旧版控制台：App ID + Access Token
    headers['X-Api-App-Id'] = config.appId || '';
    headers['X-Api-Access-Key'] = config.accessKey || '';
  }

  return headers;
}

export function parseTTSChunk(jsonStr: string): TTSChunk {
  try {
    const parsed = JSON.parse(jsonStr);
    return {
      code: parsed.code ?? 0,
      message: parsed.message ?? '',
      data: parsed.data ?? null,
    };
  } catch {
    return {
      code: -1,
      message: '解析失败',
      data: null,
    };
  }
}

export async function streamTTS(
  config: TTSClientConfig,
  req: TTSRequest,
  uid: string
): Promise<Response> {
  const headers = createTTSHeaders(config);
  const body = createTTSRequest(req, uid);

  const response = await fetch(TTS_API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`TTS API error: ${response.status} ${response.statusText}`);
  }

  return response;
}
