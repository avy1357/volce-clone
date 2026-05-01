export type AudioFormat = 'mp3' | 'pcm' | 'ogg_opus';

export interface AudioParams {
  format: AudioFormat;
  sample_rate: number;
  speech_rate: number;
  loudness_rate: number;
  emotion?: string;
  emotion_scale?: number;
}

export interface TTSRequest {
  text: string;
  speaker: string;
  audio_params: AudioParams;
  model?: string;
  ssml?: string;
}

export interface TTSChunk {
  code: number;
  message: string;
  data: string | null;
}

export interface SpeakerInfo {
  id: string;
  name: string;
  gender: 'male' | 'female';
  language: string;
  category: 'tts_1.0' | 'tts_2.0' | 'icl_1.0' | 'icl_2.0' | 'custom';
}

export interface SegmentResult {
  text: string;
  segments: TextSegment[];
}

export interface TextSegment {
  text: string;
  type: 'word' | 'punctuation' | 'number' | 'english' | 'emoji';
  index: number;
}

export interface HistoryItem {
  id: string;
  text: string;
  speaker: string;
  audioParams: AudioParams;
  createdAt: number;
  audioBlob?: Blob;
}

/** 声音复刻训练请求 */
export interface VoiceCloneTrainRequest {
  speaker_id: string;
  audio: {
    data: string; // base64 编码的音频
    format?: string;
  };
  language?: number;
  text?: string;
  extra_params?: {
    demo_text?: string;
    enable_audio_denoise?: boolean;
    enable_audio_denoise_with_snr?: boolean;
    denoise_max_snr_thresh?: number;
    reject_min_snr_thresh?: number;
    voice_clone_denoise_model_id?: string;
    voice_clone_enable_mss?: boolean;
    enable_crop_by_asr?: boolean;
    enable_check_prompt_text_quality?: boolean;
    enable_check_audio_quality?: boolean;
  };
}

/** 声音复刻训练响应 */
export interface VoiceCloneTrainResponse {
  code?: number;
  message?: string;
  available_training_times?: number;
  create_time?: number;
  language?: number;
  speaker_id?: string;
  status?: VoiceCloneStatus;
  speaker_status?: SpeakerStatusItem[];
}

/** 声音复刻状态 */
export enum VoiceCloneStatus {
  NotFound = 0,
  Training = 1,
  Success = 2,
  Failed = 3,
  Active = 4,
}

/** 音色训练状态项 */
export interface SpeakerStatusItem {
  model_type: number;
  demo_audio?: string;
}

/** 声音复刻查询请求 */
export interface VoiceCloneQueryRequest {
  speaker_id: string;
}

/** 声音复刻查询响应（与训练响应相同） */
export type VoiceCloneQueryResponse = VoiceCloneTrainResponse;

/** 支持的音频格式 */
export const SUPPORTED_AUDIO_FORMATS = ['wav', 'mp3', 'ogg', 'm4a', 'aac', 'pcm'];

/** 最大音频文件大小 10MB */
export const MAX_AUDIO_SIZE = 10 * 1024 * 1024;

/** 语种映射 */
export const LANGUAGE_MAP: Record<string, number> = {
  zh: 0,
  en: 1,
  ja: 2,
  es: 3,
  id: 4,
  pt: 5,
  de: 6,
  fr: 7,
};

/** 语种名称映射 */
export const LANGUAGE_NAMES: Record<number, string> = {
  0: '中文',
  1: '英文',
  2: '日语',
  3: '西班牙语',
  4: '印尼语',
  5: '葡萄牙语',
  6: '德语',
  7: '法语',
};

/** Model Type 名称映射 */
export const MODEL_TYPE_NAMES: Record<number, string> = {
  1: 'ICL V1',
  2: 'DiT 标准版',
  3: 'DiT 还原版',
  4: 'ICL V2',
  5: 'ICL V3',
};

/** 项目数据 */
export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  settings: {
    speaker: string;
    audioParams: AudioParams;
  };
}

/** 音色管理 - 查询音色列表响应 */
export interface SpeakerListResponse {
  ResponseMetadata: {
    RequestId: string;
    Action: string;
    Version: string;
    Service: string;
    Region: string;
  };
  Result: {
    AppID: string;
    TotalCount: number;
    NextToken: string;
    PageNumber: number;
    PageSize: number;
    Statuses: SpeakerItem[];
  };
}

/** 音色列表中的单个音色 */
export interface SpeakerItem {
  SpeakerID: string;
  State: string;
  Alias: string;
  Version: string;
  CreateTime: number;
  ExpireTime: number;
  OrderTime: number;
  DemoAudio: string;
  IsActivable: boolean;
  AvailableTrainingTimes: number;
  InstanceNO: string;
  ModelTypeDetails: {
    ModelType: number;
    DemoAudio: string;
    IclSpeakerId: string;
    ResourceID: string;
  }[];
}

/** 音色状态中文映射 */
export const SPEAKER_STATE_NAMES: Record<string, string> = {
  Unknown: '未训练',
  Training: '训练中',
  Success: '可用',
  Active: '已激活',
  Expired: '已过期',
  Reclaimed: '已回收',
};

/** 音色状态颜色映射 */
export const SPEAKER_STATE_COLORS: Record<string, string> = {
  Unknown: 'text-[var(--color-warm-gray)]',
  Training: 'text-amber-600',
  Success: 'text-emerald-600',
  Active: 'text-emerald-600',
  Expired: 'text-red-400',
  Reclaimed: 'text-red-500',
};

/** V3 声音复刻错误码映射 */
export const VOICE_CLONE_ERROR_CODES: Record<number, string> = {
  45001001: '请求参数有误，请检查必填字段和格式',
  45001101: '音频上传失败，请检查网络后重试',
  45001102: 'ASR 转写失败，请确认音频清晰可识别',
  45001104: '声纹检测未通过，请更换音频或说话人',
  45001105: '音频数据获取失败，请确认 base64 编码正确',
  45001107: '音色 ID 未找到，请确认 SpeakerID 正确',
  45001108: '音频转码失败，请确认音频格式和采样率',
  45001109: 'WER 检测错误，请确认音频和文本对应',
  45001110: '音色删除失败，请确认音色存在后重试',
  45001112: 'SNR 检测错误，请尝试更换更高质量的音频',
  45001113: '降噪失败，请关闭降噪或更换音频',
  45001114: '音频质量较差，建议更换更清晰的音频',
  45001122: '未检测到人声，请使用含清晰人声的音频',
  45001123: '已达训练次数上限，请更换其他音色 ID',
  45001124: 'ASR 文本审核未通过，请更换音频内容',
  45001125: '试听文本审核未通过，请修改试听文本',
  45001126: '试听文本长度错误，请控制在 4-80 字之间',
  45001127: '音频审核未通过，请更换合规音频',
  45001128: '音频文本审核未通过，请更换音频内容',
};

/**
 * 根据 V3 错误码获取友好的中文提示
 */
export function getVoiceCloneErrorMessage(code: number | undefined, message?: string): string {
  if (code && VOICE_CLONE_ERROR_CODES[code]) {
    return VOICE_CLONE_ERROR_CODES[code];
  }
  return message || '操作失败，请重试';
}
