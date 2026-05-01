import { createTTSRequest, parseTTSChunk } from '@/lib/tts-client';
import type { TTSRequest, AudioParams } from '@/types';

describe('createTTSRequest', () => {
  const baseParams: AudioParams = {
    format: 'mp3',
    sample_rate: 24000,
    speech_rate: 0,
    loudness_rate: 0,
  };

  it('should create correct request body with minimal params', () => {
    const req: TTSRequest = {
      text: '你好世界',
      speaker: 'zh_female_shuangkuaisisi_moon_bigtts',
      audio_params: baseParams,
    };
    const body = createTTSRequest(req, 'test-uid');
    const user = body.user as { uid: string };
    const rp = body.req_params as Record<string, unknown>;
    const ap = rp.audio_params as Record<string, unknown>;
    expect(user.uid).toBe('test-uid');
    expect(rp.text).toBe('你好世界');
    expect(rp.speaker).toBe('zh_female_shuangkuaisisi_moon_bigtts');
    expect(ap.format).toBe('mp3');
    expect(ap.sample_rate).toBe(24000);
  });

  it('should include emotion when provided', () => {
    const req: TTSRequest = {
      text: '测试',
      speaker: 'test_speaker',
      audio_params: { ...baseParams, emotion: 'happy', emotion_scale: 3 },
    };
    const body = createTTSRequest(req, 'test-uid');
    const rp = body.req_params as Record<string, unknown>;
    const ap = rp.audio_params as Record<string, unknown>;
    expect(ap.emotion).toBe('happy');
    expect(ap.emotion_scale).toBe(3);
  });

  it('should include speech_rate and loudness_rate', () => {
    const req: TTSRequest = {
      text: '测试语速',
      speaker: 'test_speaker',
      audio_params: { ...baseParams, speech_rate: 50, loudness_rate: -20 },
    };
    const body = createTTSRequest(req, 'test-uid');
    const rp = body.req_params as Record<string, unknown>;
    const ap = rp.audio_params as Record<string, unknown>;
    expect(ap.speech_rate).toBe(50);
    expect(ap.loudness_rate).toBe(-20);
  });

  it('should include model when provided', () => {
    const req: TTSRequest = {
      text: '测试',
      speaker: 'saturn_test',
      audio_params: baseParams,
      model: 'seed-tts-2.0-expressive',
    };
    const body = createTTSRequest(req, 'test-uid');
    const rp = body.req_params as Record<string, unknown>;
    expect(rp.model).toBe('seed-tts-2.0-expressive');
  });
});

describe('parseTTSChunk', () => {
  it('should parse valid JSON chunk with audio data', () => {
    const json = JSON.stringify({ code: 0, message: '', data: 'base64audiodata==' });
    const chunk = parseTTSChunk(json);
    expect(chunk.code).toBe(0);
    expect(chunk.data).toBe('base64audiodata==');
  });

  it('should parse chunk with null data', () => {
    const json = JSON.stringify({ code: 0, message: '', data: null });
    const chunk = parseTTSChunk(json);
    expect(chunk.code).toBe(0);
    expect(chunk.data).toBeNull();
  });

  it('should handle error response', () => {
    const json = JSON.stringify({ code: 3000, message: 'invalid param', data: null });
    const chunk = parseTTSChunk(json);
    expect(chunk.code).toBe(3000);
    expect(chunk.message).toBe('invalid param');
  });

  it('should throw on invalid JSON', () => {
    expect(() => parseTTSChunk('not json')).toThrow();
  });
});
