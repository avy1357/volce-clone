import { NextRequest } from 'next/server';
import { trainVoiceClone, getVoiceCloneStatus, upgradeVoiceClone } from '@/lib/voice-clone-client';

function getConfig(request: NextRequest) {
  return {
    appKey: request.headers.get('x-volc-api-key') || process.env.VOLC_APP_KEY || '',
    accessKey: request.headers.get('x-volc-api-key') || process.env.VOLC_ACCESS_KEY || '',
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    const config = getConfig(request);

    if (!config.appKey || !config.accessKey) {
      return new Response(
        JSON.stringify({ error: 'API 密钥未配置，请在配置中心设置凭据或配置环境变量' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'train') {
      const { speaker_id, audio, language, text, extra_params } = body;

      if (!speaker_id) {
        return new Response(JSON.stringify({ error: '请输入音色 ID' }), {
          status: 400, headers: { 'Content-Type': 'application/json' },
        });
      }

      if (!audio?.data) {
        return new Response(JSON.stringify({ error: '请上传音频文件' }), {
          status: 400, headers: { 'Content-Type': 'application/json' },
        });
      }

      const result = await trainVoiceClone(config, {
        speaker_id,
        audio: { data: audio.data, format: audio.format },
        language,
        text,
        extra_params,
      });

      return new Response(JSON.stringify(result), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (action === 'query') {
      const { speaker_id } = body;

      if (!speaker_id) {
        return new Response(JSON.stringify({ error: '请输入音色 ID' }), {
          status: 400, headers: { 'Content-Type': 'application/json' },
        });
      }

      const result = await getVoiceCloneStatus(config, { speaker_id });

      return new Response(JSON.stringify(result), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (action === 'upgrade') {
      const { speaker_id } = body;

      if (!speaker_id) {
        return new Response(JSON.stringify({ error: '请输入音色 ID' }), {
          status: 400, headers: { 'Content-Type': 'application/json' },
        });
      }

      const result = await upgradeVoiceClone(config, speaker_id);

      return new Response(JSON.stringify(result), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: '无效的操作，支持 action: train / query / upgrade' }), {
      status: 400, headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '未知错误';
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
}
