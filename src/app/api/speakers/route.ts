import { NextRequest, NextResponse } from 'next/server';
import { signAndRequest } from '@/lib/volc-api-signer';
import type { SpeakerListResponse } from '@/types';

/**
 * 查询音色列表
 * 查询音色优先使用 AK/SK 签名认证
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pageNumber = 1, pageSize = 20, state, speakerIds } = body;

    // 优先使用 AK/SK (查询音色需要 AK/SK)
    const appId = request.headers.get('x-volc-app-id') || process.env.VOLC_APP_ID;
    const ak = request.headers.get('x-volc-ak') || process.env.VOLC_AK;
    const sk = request.headers.get('x-volc-sk') || process.env.VOLC_SK;

    if (!appId || !ak || !sk) {
      return NextResponse.json(
        { error: '缺少火山引擎 API 配置，请在配置中心设置 App ID 和 AK/SK' },
        { status: 500 }
      );
    }

    // 使用 AK/SK 签名认证 (查询音色需要 AK/SK)
    const requestBody: Record<string, unknown> = {
      AppID: appId,
      PageNumber: pageNumber,
      PageSize: pageSize,
    };

    if (state) requestBody.State = state;
    if (speakerIds && Array.isArray(speakerIds) && speakerIds.length > 0) {
      requestBody.SpeakerIDs = speakerIds;
    }

    const result = await signAndRequest<SpeakerListResponse>({
      action: 'BatchListMegaTTSTrainStatus',
      body: requestBody,
      appId: appId,
      accessKey: ak,
      secretKey: sk,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : '查询音色失败';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
