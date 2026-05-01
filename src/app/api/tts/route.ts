import { NextRequest } from 'next/server';
import { streamTTS, parseTTSChunk } from '@/lib/tts-client';
import type { TTSRequest } from '@/types';

function getConfig(request: NextRequest) {
  return {
    apiKey: request.headers.get('x-volc-api-key') || process.env.VOLC_API_KEY || '',
    appId: request.headers.get('x-volc-app-id') || process.env.VOLC_APP_ID || '',
    accessKey: request.headers.get('x-volc-access-token') || process.env.VOLC_ACCESS_KEY || '',
    resourceId: request.headers.get('x-volc-resource-id') || process.env.VOLC_RESOURCE_ID || 'seed-tts-2.0',
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: TTSRequest = await request.json();

    if (!body.text?.trim()) {
      return new Response(JSON.stringify({ error: '文本不能为空' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!body.speaker) {
      return new Response(JSON.stringify({ error: '请选择音色' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const config = getConfig(request);

    if (!config.apiKey && (!config.appId || !config.accessKey)) {
      return new Response(
        JSON.stringify({ error: 'API 密钥未配置，请在配置中心设置凭据或配置环境变量' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const uid = body.speaker;
    const ttsResponse = await streamTTS(config, body, uid);

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const transformStream = new TransformStream({
      async transform(chunk, controller) {
        const text = decoder.decode(chunk, { stream: true });
        const lines = text.split('\n');
        
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine) continue;
          
          try {
            const parsed = parseTTSChunk(trimmedLine);
            
            if (parsed.code !== 0) {
              controller.enqueue(encoder.encode(JSON.stringify({ error: parsed.message, code: parsed.code })));
              return;
            }
            
            if (parsed.data) {
              controller.enqueue(encoder.encode(JSON.stringify({ audio: parsed.data }) + '\n'));
            }
          } catch (error) {
            console.error('Parse error:', error);
          }
        }
      },
    });

    const stream = ttsResponse.body!.pipeThrough(transformStream);

    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '未知错误';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
