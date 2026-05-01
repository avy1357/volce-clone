import type { SegmentResult, TextSegment } from '@/types';

const PUNCTUATION = /[，。！？、；：""''（）【】《》…—·\.\,\!\?\;\:\"\'\(\)\[\]\{\}]/;
const ENGLISH_WORD = /[a-zA-Z][a-zA-Z0-9]*/;
const NUMBER = /\d+\.?\d*/;

export function segmentText(text: string): SegmentResult {
  if (!text) return { text: '', segments: [] };

  const segments: TextSegment[] = [];

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });
    const parts = segmenter.segment(text);

    for (const part of parts) {
      if (part.isWordLike) {
        const type = classifySegment(part.segment);
        segments.push({ text: part.segment, type, index: segments.length });
      } else if (PUNCTUATION.test(part.segment)) {
        segments.push({ text: part.segment, type: 'punctuation', index: segments.length });
      } else if (part.segment.trim()) {
        segments.push({ text: part.segment, type: 'word', index: segments.length });
      }
    }
  } else {
    fallbackSegment(text, segments);
  }

  return { text, segments };
}

function classifySegment(text: string): TextSegment['type'] {
  if (ENGLISH_WORD.test(text)) return 'english';
  if (NUMBER.test(text)) return 'number';
  if (PUNCTUATION.test(text)) return 'punctuation';
  return 'word';
}

function fallbackSegment(text: string, segments: TextSegment[]): void {
  let i = 0;
  while (i < text.length) {
    if (/\s/.test(text[i])) { i++; continue; }
    if (PUNCTUATION.test(text[i])) {
      segments.push({ text: text[i], type: 'punctuation', index: segments.length });
      i++; continue;
    }
    const engMatch = text.slice(i).match(/^[a-zA-Z][a-zA-Z0-9]*/);
    if (engMatch) {
      segments.push({ text: engMatch[0], type: 'english', index: segments.length });
      i += engMatch[0].length; continue;
    }
    const numMatch = text.slice(i).match(/^\d+\.?\d*/);
    if (numMatch) {
      segments.push({ text: numMatch[0], type: 'number', index: segments.length });
      i += numMatch[0].length; continue;
    }
    const chineseLen = Math.min(getChineseWordLength(text, i), 4);
    segments.push({ text: text.slice(i, i + chineseLen), type: 'word', index: segments.length });
    i += chineseLen;
  }
}

function getChineseWordLength(text: string, start: number): number {
  let end = start + 1;
  while (end < text.length && end - start < 4) {
    if (PUNCTUATION.test(text[end]) || /\s/.test(text[end])) break;
    if (/[a-zA-Z0-9]/.test(text[end])) break;
    end++;
  }
  return end - start;
}
