import { segmentText } from '@/lib/text-segmenter';

describe('segmentText', () => {
  it('should segment Chinese text into words', () => {
    const result = segmentText('你好世界，今天天气真好！');
    expect(result.segments.length).toBeGreaterThan(0);
    const reconstructed = result.segments.map((s) => s.text).join('');
    expect(reconstructed).toBe('你好世界，今天天气真好！');
  });

  it('should identify punctuation type', () => {
    const result = segmentText('你好，世界！');
    const punctSegments = result.segments.filter((s) => s.type === 'punctuation');
    expect(punctSegments.length).toBeGreaterThan(0);
  });

  it('should identify English words', () => {
    const result = segmentText('这是一个Hello World测试');
    const englishSegments = result.segments.filter((s) => s.type === 'english');
    expect(englishSegments.length).toBeGreaterThan(0);
  });

  it('should identify numbers', () => {
    const result = segmentText('价格是99.9元');
    const numberSegments = result.segments.filter((s) => s.type === 'number');
    expect(numberSegments.length).toBeGreaterThan(0);
  });

  it('should handle empty string', () => {
    const result = segmentText('');
    expect(result.segments).toEqual([]);
    expect(result.text).toBe('');
  });

  it('should preserve index order', () => {
    const result = segmentText('你好世界');
    for (let i = 0; i < result.segments.length; i++) {
      expect(result.segments[i].index).toBe(i);
    }
  });
});
