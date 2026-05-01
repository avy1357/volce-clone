'use client';

import { useState, useCallback, useEffect } from 'react';
import { AudioUploader } from './AudioUploader';
import { useVoiceClone } from '@/hooks/useVoiceClone';
import { credFetch } from '@/lib/credentials';
import { VoiceCloneStatus, LANGUAGE_MAP, LANGUAGE_NAMES, MODEL_TYPE_NAMES, SPEAKER_STATE_NAMES, SPEAKER_STATE_COLORS, getVoiceCloneErrorMessage } from '@/types';
import type { VoiceCloneTrainResponse, SpeakerItem, SpeakerListResponse } from '@/types';

const STATUS_CONFIG: Record<number, { text: string; color: string }> = {
  [VoiceCloneStatus.NotFound]: { text: '未找到', color: 'text-[var(--color-warm-gray)]' },
  [VoiceCloneStatus.Training]: { text: '训练中', color: 'text-amber-600' },
  [VoiceCloneStatus.Success]: { text: '训练成功', color: 'text-emerald-600' },
  [VoiceCloneStatus.Failed]: { text: '训练失败', color: 'text-red-500' },
  [VoiceCloneStatus.Active]: { text: '已激活', color: 'text-emerald-600' },
};

interface VoiceClonePanelProps {
  onSpeakerReady?: (speakerId: string) => void;
}

export function VoiceClonePanel({ onSpeakerReady }: VoiceClonePanelProps) {
  const [speakerId, setSpeakerId] = useState('');
  const [language, setLanguage] = useState(0);
  const [demoText, setDemoText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<'train' | 'query'>('train');

  // 查询音色列表状态
  const [speakers, setSpeakers] = useState<SpeakerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoadingSpeakers, setIsLoadingSpeakers] = useState(false);
  const [speakersError, setSpeakersError] = useState<string | null>(null);
  const [speakerFilter, setSpeakerFilter] = useState('');
  const [upgradingId, setUpgradingId] = useState<string | null>(null);

  const vc = useVoiceClone();
  const result: VoiceCloneTrainResponse | null = vc.queryResult || vc.trainResult;

  useEffect(() => {
    if (result?.status === VoiceCloneStatus.Success || result?.status === VoiceCloneStatus.Active) {
      onSpeakerReady?.(result.speaker_id ?? speakerId);
    }
  }, [result?.status, result?.speaker_id, speakerId, onSpeakerReady]);

  const handleTrain = useCallback(async () => {
    if (!speakerId.trim() || !selectedFile) return;
    await vc.train(speakerId, selectedFile, language, demoText || undefined);
  }, [speakerId, selectedFile, language, demoText, vc]);

  const handleQuery = useCallback(async () => {
    if (!speakerId.trim()) return;
    await vc.query(speakerId);
  }, [speakerId, vc]);

  const handlePlayDemo = useCallback((url: string) => {
    const audio = new Audio(url);
    audio.play();
  }, []);

  // 查询音色列表
  const handleFetchSpeakers = useCallback(async (page = 1) => {
    setIsLoadingSpeakers(true);
    setSpeakersError(null);
    try {
      const body: Record<string, unknown> = { pageNumber: page, pageSize: 20 };
      if (speakerFilter.trim()) {
        body.speakerIds = [speakerFilter.trim()];
      }
      const response = await credFetch('/api/speakers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || `查询失败: ${response.status}`);
      }
      const data: SpeakerListResponse = await response.json();
      const list = data.Result?.Statuses ?? [];
      // 有名字的排前面
      list.sort((a, b) => {
        const aHas = a.Alias ? 0 : 1;
        const bHas = b.Alias ? 0 : 1;
        return aHas - bHas;
      });
      setSpeakers(list);
      setTotalCount(data.Result?.TotalCount ?? 0);
    } catch (error) {
      setSpeakersError(error instanceof Error ? error.message : '查询音色失败');
    } finally {
      setIsLoadingSpeakers(false);
    }
  }, [speakerFilter]);

  const handleUpgrade = useCallback(async (id: string) => {
    setUpgradingId(id);
    try {
      const response = await credFetch('/api/voice-clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'upgrade', speaker_id: id }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      handleFetchSpeakers();
    } catch (err) {
      alert(err instanceof Error ? err.message : '升级失败');
    } finally {
      setUpgradingId(null);
    }
  }, [handleFetchSpeakers]);

  // 切换到查询标签时自动加载
  useEffect(() => {
    if (activeTab === 'query') {
      handleFetchSpeakers();
    }
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-0.5 p-0.5 bg-[#f5f5f5] rounded-[10px]">
        <button type="button" onClick={() => setActiveTab('train')}
          className={`flex-1 py-2 text-[13px] font-medium rounded-[8px] transition-all ${
            activeTab === 'train' ? 'bg-white text-black shadow-sm' : 'text-[var(--color-warm-gray)] hover:text-[var(--color-dark-gray)]'
          }`}>
          训练音色
        </button>
        <button type="button" onClick={() => setActiveTab('query')}
          className={`flex-1 py-2 text-[13px] font-medium rounded-[8px] transition-all ${
            activeTab === 'query' ? 'bg-white text-black shadow-sm' : 'text-[var(--color-warm-gray)] hover:text-[var(--color-dark-gray)]'
          }`}>
          查询音色
        </button>
      </div>

      {activeTab === 'train' && (
        <>
          {/* Speaker ID */}
          <div className="space-y-1.5">
            <label className="text-[14px] font-medium text-black">音色 ID</label>
            <input type="text" value={speakerId} onChange={(e) => setSpeakerId(e.target.value)}
              placeholder="从火山引擎控制台获取，如 S_xxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-[10px] border border-[var(--color-border-light)] text-[14px] text-black placeholder:text-[var(--color-warm-gray)] bg-white focus:border-black/20 focus:shadow-[0_0_0_2px_rgba(0,0,0,0.04)] outline-none transition-all"
              style={{ boxShadow: 'var(--shadow-inset)' }} />
          </div>

          <AudioUploader onFileSelect={setSelectedFile} disabled={vc.isTraining} />

          <div className="space-y-1.5">
            <label className="text-[14px] font-medium text-black">语种</label>
            <div className="flex gap-1.5 flex-wrap">
              {Object.entries(LANGUAGE_MAP).map(([key, value]) => (
                <button key={key} type="button" onClick={() => setLanguage(value)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                    language === value ? 'bg-black text-white' : 'bg-[#f5f5f5] text-[var(--color-dark-gray)] hover:bg-[#ebebeb]'
                  }`}>
                  {LANGUAGE_NAMES[value]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[14px] font-medium text-black">
              试听文本 <span className="text-[var(--color-warm-gray)] font-normal text-[12px]">可选, 4-80字</span>
            </label>
            <input type="text" value={demoText} onChange={(e) => setDemoText(e.target.value)} maxLength={80}
              placeholder="训练成功后的试听文本"
              className="w-full px-3.5 py-2.5 rounded-[10px] border border-[var(--color-border-light)] text-[14px] text-black placeholder:text-[var(--color-warm-gray)] bg-white focus:border-black/20 focus:shadow-[0_0_0_2px_rgba(0,0,0,0.04)] outline-none transition-all"
              style={{ boxShadow: 'var(--shadow-inset)' }} />
          </div>

          <button type="button" onClick={handleTrain}
            disabled={!speakerId.trim() || !selectedFile || vc.isTraining}
            className="w-full py-2.5 rounded-full bg-black text-white text-[14px] font-medium hover:bg-[#333] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            style={{ boxShadow: 'var(--shadow-button)' }}>
            {vc.isTraining ? '提交中...' : '开始训练'}
          </button>

          {vc.isTraining && vc.uploadProgress > 0 && (
            <div className="w-full h-1 bg-[#ebebeb] rounded-full overflow-hidden">
              <div className="h-full bg-black rounded-full transition-all duration-500"
                style={{ width: `${vc.uploadProgress}%` }} />
            </div>
          )}
        </>
      )}

      {activeTab === 'query' && (
        <>
          {/* 搜索栏 */}
          <div className="flex gap-2">
            <input type="text" value={speakerFilter} onChange={(e) => setSpeakerFilter(e.target.value)}
              placeholder="输入音色 ID 筛选，留空查询全部"
              className="flex-1 px-3.5 py-2.5 rounded-[10px] border border-[var(--color-border-light)] text-[14px] text-black placeholder:text-[var(--color-warm-gray)] bg-white focus:border-black/20 outline-none transition-all"
              style={{ boxShadow: 'var(--shadow-inset)' }} />
            <button type="button" onClick={() => handleFetchSpeakers()}
              disabled={isLoadingSpeakers}
              className="px-4 py-2.5 rounded-full bg-black text-white text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-all"
              style={{ boxShadow: 'var(--shadow-button)' }}>
              {isLoadingSpeakers ? '查询中...' : '查询'}
            </button>
          </div>

          {/* 总数 */}
          {totalCount > 0 && (
            <p className="text-[12px] text-[var(--color-warm-gray)]">
              共 {totalCount} 个音色
            </p>
          )}

          {/* 音色列表 */}
          {speakers.length > 0 ? (
            <div className="space-y-2">
              {speakers.map((speaker) => (
                <div key={speaker.SpeakerID}
                  className="p-4 rounded-[12px] bg-[#fafafa] border border-[var(--color-border-light)] space-y-2.5">
                  {/* 头部：名称 + 状态 */}
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-black truncate">
                      {speaker.Alias || speaker.SpeakerID}
                    </span>
                    <span className={`text-[12px] font-medium shrink-0 ${SPEAKER_STATE_COLORS[speaker.State] ?? 'text-[var(--color-warm-gray)]'}`}>
                      {SPEAKER_STATE_NAMES[speaker.State] ?? speaker.State}
                    </span>
                  </div>

                  {/* 详情 */}
                  <div className="flex items-center gap-4 text-[12px] text-[var(--color-warm-gray)]">
                    {speaker.AvailableTrainingTimes !== undefined && (
                      <span>剩余训练: {speaker.AvailableTrainingTimes} 次</span>
                    )}
                    {speaker.CreateTime && (
                      <span>创建: {new Date(speaker.CreateTime).toLocaleDateString()}</span>
                    )}
                    {speaker.ExpireTime && (
                      <span>到期: {new Date(speaker.ExpireTime).toLocaleDateString()}</span>
                    )}
                  </div>

                  {/* 升级音色按钮 */}
                  {(speaker.State === '2' || speaker.State === '4') && (
                    <button type="button" onClick={() => handleUpgrade(speaker.SpeakerID)}
                      disabled={upgradingId === speaker.SpeakerID}
                      className="flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium text-[var(--color-dark-gray)] bg-white border border-[var(--color-border-light)] hover:border-black/20 hover:text-black disabled:opacity-40 transition-all">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18" />
                      </svg>
                      {upgradingId === speaker.SpeakerID ? '升级中...' : '升级为统一管理'}
                    </button>
                  )}

                  {/* 可用模型 + 试听 */}
                  {speaker.ModelTypeDetails && speaker.ModelTypeDetails.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {speaker.ModelTypeDetails.map((model, i) => (
                        <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[var(--color-border-light)]">
                          <span className="text-[11px] font-medium text-black">
                            {MODEL_TYPE_NAMES[model.ModelType] ?? `Type ${model.ModelType}`}
                          </span>
                          {model.DemoAudio && (
                            <button type="button" onClick={() => handlePlayDemo(model.DemoAudio)}
                              className="flex items-center gap-0.5 text-[11px] text-[var(--color-dark-gray)] hover:text-black transition-colors">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                              试听
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Demo 试听 */}
                  {speaker.DemoAudio && !speaker.ModelTypeDetails?.length && (
                    <button type="button" onClick={() => handlePlayDemo(speaker.DemoAudio)}
                      className="flex items-center gap-1 text-[12px] font-medium text-black hover:text-[var(--color-dark-gray)] transition-colors">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      试听 Demo
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : !isLoadingSpeakers && !speakersError ? (
            <div className="text-center py-10">
              <p className="text-[14px] text-[var(--color-dark-gray)] mb-1">暂无音色</p>
              <p className="text-[12px] text-[var(--color-warm-gray)]">
                {speakerFilter ? '未找到匹配的音色，请检查 ID' : '请先在火山引擎控制台购买音色'}
              </p>
            </div>
          ) : null}

          {speakersError && (
            <div className="px-3 py-2 rounded-[10px] bg-red-50 border border-red-100 text-[13px] text-red-600">
              {speakersError}
            </div>
          )}
        </>
      )}

      {/* 训练结果（训练标签页） */}
      {activeTab === 'train' && result && (
        <div className="p-4 rounded-[16px] bg-[#fafafa] border border-[var(--color-border-light)] space-y-3">
          <h4 className="text-[14px] font-medium text-black">训练结果</h4>

          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[var(--color-dark-gray)]">状态</span>
            <span className={`text-[13px] font-medium ${STATUS_CONFIG[result.status ?? 0]?.color ?? 'text-[var(--color-warm-gray)]'}`}>
              {result.status === VoiceCloneStatus.Training && '⏳ '}
              {STATUS_CONFIG[result.status ?? 0]?.text ?? '未知'}
            </span>
          </div>

          {result.available_training_times !== undefined && (
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[var(--color-dark-gray)]">剩余次数</span>
              <span className="text-[13px] font-medium text-black">{result.available_training_times}</span>
            </div>
          )}

          {result.language !== undefined && (
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[var(--color-dark-gray)]">语种</span>
              <span className="text-[13px] font-medium text-black">{LANGUAGE_NAMES[result.language] ?? '未知'}</span>
            </div>
          )}

          {result.speaker_status && result.speaker_status.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="text-[13px] text-[var(--color-dark-gray)]">可用模型</span>
              <div className="space-y-1.5">
                {result.speaker_status.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-[10px] bg-white border border-[var(--color-border-light)]">
                    <span className="text-[12px] font-medium text-black px-2.5 py-1 rounded-full bg-[#f5f5f5]">
                      {MODEL_TYPE_NAMES[item.model_type] ?? `Type ${item.model_type}`}
                    </span>
                    {item.demo_audio && (
                      <button type="button" onClick={() => handlePlayDemo(item.demo_audio!)}
                        className="flex items-center gap-1 text-[12px] font-medium text-black hover:text-[var(--color-dark-gray)] transition-colors">
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                        试听
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.status === VoiceCloneStatus.Training && (
            <p className="text-[12px] text-amber-600 flex items-center gap-1.5 pt-1">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
              自动轮询中...
            </p>
          )}
        </div>
      )}

      {vc.error && activeTab === 'train' && (
        <div className="px-3 py-2 rounded-[10px] bg-red-50 border border-red-100 text-[13px] text-red-600">
          {getVoiceCloneErrorMessage(vc.trainResult?.code, vc.error)}
        </div>
      )}
    </div>
  );
}
