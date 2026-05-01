'use client';

import { useState, useCallback, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { TextInput } from '@/components/TextInput';
import { SpeakerSelector } from '@/components/SpeakerSelector';
import { AudioControls } from '@/components/AudioControls';
import { AudioPlayer } from '@/components/AudioPlayer';
import { SegmentedText } from '@/components/SegmentedText';
import { HistoryPanel } from '@/components/HistoryPanel';
import { useTTS } from '@/hooks/useTTS';
import { useHistory } from '@/hooks/useHistory';
import { useProjects } from '@/hooks/useProjects';
import type { AudioParams, SegmentResult, HistoryItem } from '@/types';

export default function ProjectSynthesisPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { getProject } = useProjects();
  const project = getProject(projectId);

  // 所有 hooks 必须在条件返回之前调用
  const [text, setText] = useState('');
  const [speaker, setSpeaker] = useState(project?.settings.speaker ?? 'saturn_zh_female_qingxin');
  const [audioParams, setAudioParams] = useState<AudioParams>(project?.settings.audioParams ?? {
    format: 'mp3', sample_rate: 24000, speech_rate: 0, loudness_rate: 0,
  });
  const [segmentResult, setSegmentResult] = useState<SegmentResult | null>(null);
  const [isSegmenting, setIsSegmenting] = useState(false);
  const [synthError, setSynthError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // 从 AI 对话页面接收文本
  useEffect(() => {
    const chatText = sessionStorage.getItem('tts_text_from_chat');
    if (chatText) {
      setText(chatText);
      sessionStorage.removeItem('tts_text_from_chat');
    }
  }, []);

  const tts = useTTS();
  const history = useHistory();

  const handleSynthesize = useCallback(async () => {
    if (!text.trim()) return;
    setSynthError(null);
    try {
      await tts.synthesize(text, speaker, audioParams);
      history.addItem(text, speaker, audioParams);
    } catch (error) {
      setSynthError(error instanceof Error ? error.message : '合成失败');
    }
  }, [text, speaker, audioParams, tts, history]);

  const handleSegment = useCallback(async (inputText: string) => {
    setIsSegmenting(true);
    try {
      const response = await fetch('/api/segment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText }),
      });
      const result: SegmentResult = await response.json();
      setSegmentResult(result);
    } catch { setSegmentResult(null); }
    finally { setIsSegmenting(false); }
  }, []);

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setText(item.text);
    setSpeaker(item.speaker);
    setAudioParams(item.audioParams);
  }, []);

  const handleDownload = useCallback(() => {
    if (!tts.audioUrl) return;
    const a = document.createElement('a');
    a.href = tts.audioUrl;
    a.download = `tts-${Date.now()}.${audioParams.format === 'ogg_opus' ? 'ogg' : audioParams.format}`;
    a.click();
  }, [tts.audioUrl, audioParams.format]);

  // 条件返回移到所有 hooks 之后
  if (!project) return null;

  return (
    <div>
      {/* 项目头部 */}
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10"
        style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="max-w-4xl mx-auto px-6 py-3 flex items-center gap-3">
          <Link href="/projects" className="p-1.5 rounded-full hover:bg-[#f5f5f5] transition-all text-[var(--color-warm-gray)]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </Link>
          <div className="flex-1 min-w-0">
            <h2 className="text-[16px] font-semibold text-black tracking-tight truncate">{project.name}</h2>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <section className="bg-white rounded-[16px] p-5 border border-[var(--color-border-light)]"
              style={{ boxShadow: 'var(--shadow-card)' }}>
              <TextInput value={text} onChange={(v) => { setText(v); setSegmentResult(null); }}
                onSegment={handleSegment} isSegmenting={isSegmenting} />
            </section>

            {segmentResult && (
              <section className="bg-white rounded-[16px] p-5 border border-[var(--color-border-light)]"
                style={{ boxShadow: 'var(--shadow-card)' }}>
                <SegmentedText result={segmentResult} isSegmenting={false} />
              </section>
            )}

            <section className="bg-white rounded-[16px] p-5 border border-[var(--color-border-light)]"
              style={{ boxShadow: 'var(--shadow-card)' }}>
              <SpeakerSelector value={speaker} onChange={setSpeaker} />
            </section>

            <AudioControls params={audioParams} onChange={setAudioParams} />

            <button onClick={handleSynthesize} disabled={!text.trim() || tts.isSynthesizing}
              className="w-full py-3 rounded-full bg-black text-white text-[14px] font-medium hover:bg-[#333] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              style={{ boxShadow: 'var(--shadow-button)' }}>
              {tts.isSynthesizing ? '合成中...' : '开始合成'}
            </button>

            <section className="bg-white rounded-[16px] p-5 border border-[var(--color-border-light)]"
              style={{ boxShadow: 'var(--shadow-card)' }}>
              <AudioPlayer isPlaying={tts.isPlaying} isStreaming={tts.isStreaming} isSynthesizing={tts.isSynthesizing}
                error={synthError || tts.error} audioUrl={tts.audioUrl} progress={tts.progress}
                onPlay={tts.play} onPause={tts.pause} onStop={tts.stop} onAbort={tts.abort}
                onDownload={handleDownload} />
            </section>
          </div>

          <aside className="lg:col-span-1">
            <div className="bg-white rounded-[16px] p-5 border border-[var(--color-border-light)] sticky top-20"
              style={{ boxShadow: 'var(--shadow-card)' }}>
              <button onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 text-[14px] font-medium text-black mb-3 lg:mb-0">
                <svg className="w-4 h-4 text-[var(--color-warm-gray)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                历史记录
                <span className="text-[12px] text-[var(--color-warm-gray)]">({history.history.length})</span>
              </button>
              <div className={showHistory ? '' : 'hidden lg:block'}>
                <HistoryPanel history={history.history} onSelect={handleHistorySelect}
                  onRemove={history.removeItem} onClear={history.clearHistory} />
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
