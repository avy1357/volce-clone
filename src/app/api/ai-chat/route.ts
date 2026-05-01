import { NextRequest } from 'next/server';

const ARK_API_BASE_URL = 'https://ark.cn-beijing.volces.com/api/v3';
const DEFAULT_MODEL = 'doubao-seed-2-0-pro-260215';

function getApiKey(request: NextRequest): string {
  return request.headers.get('x-volc-ark-api-key') || request.headers.get('x-volc-api-key') || process.env.ARK_API_KEY || '';
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, model } = body;

    if (!messages?.length || !messages[messages.length - 1]?.content?.trim()) {
      return new Response(JSON.stringify({ error: '请输入内容' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    const apiKey = getApiKey(request);
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'API Key 未配置，请在配置中心设置' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 确保有系统提示词要求用中文回复
    const modifiedMessages = [...messages];
    const hasSystemMessage = modifiedMessages.some(msg => msg.role === 'system');
    
    if (!hasSystemMessage) {
      modifiedMessages.unshift({
        role: 'system',
        content: '你是一个有帮助的AI助手，请用中文回答所有问题。'
      });
    } else {
      // 如果已有系统提示词，确保它包含中文要求
      const systemMsgIndex = modifiedMessages.findIndex(msg => msg.role === 'system');
      if (systemMsgIndex !== -1) {
        const systemMsg = modifiedMessages[systemMsgIndex];
        if (!systemMsg.content.includes('中文')) {
          modifiedMessages[systemMsgIndex] = {
            ...systemMsg,
            content: systemMsg.content + ' 请用中文回答。'
          };
        }
      }
    }
    
    const arkResponse = await fetch(`${ARK_API_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || DEFAULT_MODEL,
        messages: modifiedMessages,
        temperature: 0.7,
        max_tokens: 1000,
        stream: false,
      }),
    });

    if (!arkResponse.ok) {
      const errorText = await arkResponse.text();
      return new Response(JSON.stringify({ error: `方舟 API 错误: ${arkResponse.status}`, detail: errorText }), {
        status: arkResponse.status, headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await arkResponse.json();

    // 提取回复文本
    let replyText = '';
    if (data.choices?.length > 0) {
      const choice = data.choices[0];
      if (choice.message?.content) {
        replyText = choice.message.content;
      }
    }

    return new Response(JSON.stringify({ reply: replyText, raw: data }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '未知错误';
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
}
