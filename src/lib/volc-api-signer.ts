/**
 * 火山引擎 API V4 签名工具
 * 参考文档：https://www.volcengine.com/docs/6369/67269
 */

import crypto from 'crypto';

const SERVICE = 'speech_saas_prod';
const REGION = 'cn-north-1';
const HOST = 'open.volcengineapi.com';

interface SignParams {
  action: string;
  body: Record<string, unknown>;
  appId: string;
  accessKey: string;
  secretKey: string;
}

/**
 * HMAC-SHA256，返回 hex 字符串
 */
function hmacSha256Hex(key: string | Buffer, data: string): string {
  return crypto.createHmac('sha256', key).update(data).digest('hex');
}

/**
 * HMAC-SHA256，返回 Buffer
 */
function hmacSha256Buf(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data).digest();
}

/**
 * SHA256 哈希，返回 hex 字符串
 */
function sha256Hex(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * URI 编码（RFC 3986）
 */
function uriEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, '%21')
    .replace(/'/g, '%27')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/\*/g, '%2A');
}

/**
 * 对查询参数进行规范编码
 */
function buildCanonicalQueryString(params: Record<string, string>): string {
  const sortedKeys = Object.keys(params).sort();
  return sortedKeys
    .map((key) => `${uriEncode(key)}=${uriEncode(params[key])}`)
    .join('&');
}

/**
 * 创建火山引擎 API 签名请求
 */
export async function signAndRequest<T>(params: SignParams): Promise<T> {
  const { action, body, appId, accessKey, secretKey } = params;

  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
  const amzDate = dateStamp + 'T' + now.toISOString().slice(11, 19).replace(/:/g, '') + 'Z';

  const bodyStr = JSON.stringify(body);
  const payloadHash = sha256Hex(bodyStr);

  // Query 参数：Action 和 Version 必须在 query 中
  const queryParams: Record<string, string> = {
    Action: action,
    Version: '2023-11-07',
  };

  const canonicalQueryStr = buildCanonicalQueryString(queryParams);

  // CanonicalHeaders：只包含 host 和 x-date（参考官方示例）
  const canonicalHeaders = `host:${HOST}\nx-date:${amzDate}\n`;
  const signedHeaders = 'host;x-date';

  // CanonicalRequest
  const canonicalRequest = [
    'POST',
    '/',
    canonicalQueryStr,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  // StringToSign
  const credentialScope = `${dateStamp}/${REGION}/${SERVICE}/request`;
  const stringToSign = [
    'HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  // 派生签名密钥（参考官方文档步骤四）
  // kDate: 密钥为 Secret Access Key 原始字符串
  const kDate = hmacSha256Buf(secretKey, dateStamp);
  // 后续步骤直接使用 Buffer 作为密钥
  const kRegion = hmacSha256Buf(kDate, REGION);
  const kService = hmacSha256Buf(kRegion, SERVICE);
  const kSigning = hmacSha256Buf(kService, 'request');

  // 计算签名
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  // Authorization
  const authorization = `HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const url = `https://${HOST}/?${canonicalQueryStr}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Host': HOST,
      'X-Date': amzDate,
      'Authorization': authorization,
    },
    body: bodyStr,
  });

  const data = await response.json() as Record<string, unknown>;

  if (!response.ok || (data.ResponseMetadata as Record<string, unknown>)?.Error) {
    const meta = data.ResponseMetadata as { Error?: { Code: string; Message: string } } | undefined;
    throw new Error(meta?.Error?.Message || `API 请求失败: ${response.status}`);
  }

  return data as T;
}
