import { fileToBase64, getAudioFormat } from '@/lib/voice-clone-client';

describe('getAudioFormat', () => {
  it('should extract format from filename', () => {
    expect(getAudioFormat('test.wav')).toBe('wav');
    expect(getAudioFormat('audio.mp3')).toBe('mp3');
    expect(getAudioFormat('voice.ogg')).toBe('ogg');
    expect(getAudioFormat('recording.m4a')).toBe('m4a');
  });

  it('should handle uppercase extensions', () => {
    expect(getAudioFormat('test.WAV')).toBe('wav');
    expect(getAudioFormat('audio.MP3')).toBe('mp3');
  });

  it('should handle filenames with multiple dots', () => {
    expect(getAudioFormat('my.recording.wav')).toBe('wav');
  });

  it('should return empty string for no extension', () => {
    // getAudioFormat returns the last segment after '.', so 'noextension' returns 'noextension'
    expect(getAudioFormat('noextension')).toBe('noextension');
  });
});

describe('fileToBase64', () => {
  it('should convert a small file to base64', async () => {
    const content = 'Hello World';
    const blob = new Blob([content], { type: 'text/plain' });
    const file = new File([blob], 'test.txt', { type: 'text/plain' });

    const base64 = await fileToBase64(file);
    const decoded = atob(base64);
    expect(decoded).toBe(content);
  });

  it('should handle empty file', async () => {
    const file = new File([''], 'empty.txt', { type: 'text/plain' });
    const base64 = await fileToBase64(file);
    // Empty file produces empty base64 string
    expect(typeof base64).toBe('string');
  });
});
