import { base64ToUint8Array, mergeAudioChunks } from '@/lib/audio-decoder';

describe('base64ToUint8Array', () => {
  it('should decode base64 string to Uint8Array', () => {
    const input = 'SGVsbG8gV29ybGQ=';
    const result = base64ToUint8Array(input);
    // "Hello World" in bytes
    const expected = new Uint8Array([72, 101, 108, 108, 111, 32, 87, 111, 114, 108, 100]);
    expect(result).toEqual(expected);
  });

  it('should handle empty string', () => {
    const result = base64ToUint8Array('');
    expect(result.length).toBe(0);
  });

  it('should handle binary data correctly', () => {
    const bytes = new Uint8Array([0, 1, 2, 255, 254, 253]);
    const base64 = btoa(String.fromCharCode(...bytes));
    const result = base64ToUint8Array(base64);
    expect(result).toEqual(bytes);
  });
});

describe('mergeAudioChunks', () => {
  it('should merge multiple Uint8Array chunks', () => {
    const chunk1 = new Uint8Array([1, 2, 3]);
    const chunk2 = new Uint8Array([4, 5, 6]);
    const chunk3 = new Uint8Array([7, 8]);
    const merged = mergeAudioChunks([chunk1, chunk2, chunk3]);
    expect(merged).toEqual(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]));
  });

  it('should handle empty array', () => {
    const merged = mergeAudioChunks([]);
    expect(merged.length).toBe(0);
  });

  it('should handle single chunk', () => {
    const chunk = new Uint8Array([1, 2, 3]);
    const merged = mergeAudioChunks([chunk]);
    expect(merged).toEqual(chunk);
  });
});
