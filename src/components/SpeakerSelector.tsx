'use client';

import { useState, useEffect, useCallback } from 'react';
import { credFetch } from '@/lib/credentials';
import type { SpeakerInfo, SpeakerItem } from '@/types';

interface SpeakerSelectorProps {
  value: string;
  onChange: (speaker: string) => void;
}

const PRESET_SPEAKERS: SpeakerInfo[] = [
  { id: 'saturn_zh_female_qingxin', name: '清新女声', gender: 'female', language: 'zh', category: 'icl_2.0' },
  { id: 'saturn_zh_male_wenrou', name: '温柔男声', gender: 'male', language: 'zh', category: 'icl_2.0' },
  { id: 'S_zh_female_chunhou', name: '醇厚女声', gender: 'female', language: 'zh', category: 'icl_1.0' },
  { id: 'S_zh_male_dingshi', name: '磁性男声', gender: 'male', language: 'zh', category: 'icl_1.0' },
  { id: 'zh_female_shuangkuaisisi_moon_bigtts', name: '爽快思思', gender: 'female', language: 'zh', category: 'tts_2.0' },
  { id: 'BV700_streaming', name: '博涵', gender: 'male', language: 'zh', category: 'tts_2.0' },
];

const CATEGORY_LABELS: Record<string, string> = {
  'icl_2.0': '复刻 2.0',
  'icl_1.0': '复刻 1.0',
  'tts_2.0': '合成 2.0',
  'custom': '我的音色',
};

function SpeakerCard({ speaker, isSelected, onClick }: {
  speaker: { id: string; name: string; category: string; gender?: string };
  isSelected: boolean;
  onClick: () => void;
}) {
  const gender = speaker.gender ?? (speaker.name.includes('女') ? 'female' : 'male');
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-3 rounded-[12px] border text-left transition-all ${
        isSelected
          ? 'border-black/15 bg-[var(--color-warm-stone)]'
          : 'border-[var(--color-border-light)] bg-white hover:border-black/10 hover:bg-[#fafafa]'
      }`}
      style={{ boxShadow: 'var(--shadow-inset)' }}
    >
      <div className="flex items-center gap-2">
        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] shrink-0 ${
          isSelected ? 'bg-black text-white' : 'bg-[#f5f5f5] text-[var(--color-warm-gray)]'
        }`}>
          {gender === 'female' ? '♀' : '♂'}
        </div>
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-black truncate">{speaker.name}</div>
          <div className="text-[11px] text-[var(--color-warm-gray)]">{CATEGORY_LABELS[speaker.category] ?? speaker.category}</div>
        </div>
      </div>
    </button>
  );
}

export function SpeakerSelector({ value, onChange }: SpeakerSelectorProps) {
  const [customSpeakers, setCustomSpeakers] = useState<SpeakerInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCustomSpeakers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await credFetch('/api/speakers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageNumber: 1, pageSize: 100 }),
      });
      if (!response.ok) return;
      const data = await response.json() as {
        Result?: { Statuses?: SpeakerItem[] };
      };
      const items = data.Result?.Statuses ?? [];
      // 只取可用（Success/Active）的音色，按 SpeakerID 去重
      const seen = new Set<string>();
      const available = items.filter((s) => {
        if (s.State !== 'Success' && s.State !== 'Active') return false;
        if (seen.has(s.SpeakerID)) return false;
        seen.add(s.SpeakerID);
        return true;
      });
      setCustomSpeakers(
        available.map((s) => ({
          id: s.SpeakerID,
          name: s.Alias || s.SpeakerID,
          gender: (s.SpeakerID.includes('_female') || s.SpeakerID.includes('_zh_female')) ? 'female' : 'male',
          language: 'zh',
          category: 'custom',
        }))
      );
    } catch {
      // 静默失败，不影响预设音色使用
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomSpeakers();
  }, [fetchCustomSpeakers]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[14px] font-medium text-black">选择音色</label>
        <button type="button" onClick={fetchCustomSpeakers} disabled={isLoading}
          className="text-[12px] text-[var(--color-warm-gray)] hover:text-black transition-colors disabled:opacity-40">
          {isLoading ? '刷新中...' : '刷新音色'}
        </button>
      </div>

      {/* 预设音色 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {PRESET_SPEAKERS.map((speaker) => (
          <SpeakerCard
            key={speaker.id}
            speaker={speaker}
            isSelected={value === speaker.id}
            onClick={() => onChange(speaker.id)}
          />
        ))}
      </div>

      {/* 我的音色（从 API 查询） */}
      {customSpeakers.length > 0 && (
        <div className="space-y-2">
          <p className="text-[12px] font-medium text-[var(--color-warm-gray)] uppercase tracking-wider">我的音色</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {customSpeakers.map((speaker) => (
              <SpeakerCard
                key={speaker.id}
                speaker={speaker}
                isSelected={value === speaker.id}
                onClick={() => onChange(speaker.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
