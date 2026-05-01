export function base64ToUint8Array(base64: string): Uint8Array {
  if (!base64) return new Uint8Array(0);
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function mergeAudioChunks(chunks: Uint8Array[]): Uint8Array {
  if (chunks.length === 0) return new Uint8Array(0);
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}

export function createAudioBlob(audioData: Uint8Array, format: string): Blob {
  const mimeType = format === 'ogg_opus' ? 'audio/ogg' : `audio/${format}`;
  return new Blob([audioData.buffer as ArrayBuffer], { type: mimeType });
}

export function createAudioURL(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokeAudioURL(url: string): void {
  URL.revokeObjectURL(url);
}
