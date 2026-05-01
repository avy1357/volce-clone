/**
 * 从 localStorage 读取火山引擎凭据，附加到 fetch 请求头中
 * 用于前端调用后端 API 时传递用户在配置中心设置的凭据
 */

const STORAGE_KEY = 'volc_credentials';

interface Credentials {
  apiKey: string;
  arkApiKey: string;
  appId: string;
  ak: string;
  sk: string;
  at: string;
}

function loadCredentials(): Credentials {
  const empty: Credentials = { apiKey: '', arkApiKey: '', appId: '', ak: '', sk: '', at: '' };
  if (typeof window === 'undefined') return empty;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...empty, ...JSON.parse(stored) };
  } catch { /* ignore */ }
  return empty;
}

/**
 * 将 localStorage 中的凭据转为请求头
 * - x-volc-api-key: 新版 API Key（优先）
 * - x-volc-app-id: App ID（旧版）
 * - x-volc-access-token: Access Token（旧版）
 * - x-volc-ak: Access Key（旧版）
 * - x-volc-sk: Secret Key（旧版）
 */
export function getCredentialHeaders(): Record<string, string> {
  const creds = loadCredentials();
  const headers: Record<string, string> = {};
  if (creds.apiKey) headers['x-volc-api-key'] = creds.apiKey;
  if (creds.arkApiKey) headers['x-volc-ark-api-key'] = creds.arkApiKey;
  if (creds.appId) headers['x-volc-app-id'] = creds.appId;
  if (creds.at) headers['x-volc-access-token'] = creds.at;
  if (creds.ak) headers['x-volc-ak'] = creds.ak;
  if (creds.sk) headers['x-volc-sk'] = creds.sk;
  return headers;
}

/**
 * 带凭据的 fetch 封装
 */
export async function credFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  const credHeaders = getCredentialHeaders();
  for (const [key, value] of Object.entries(credHeaders)) {
    if (!headers.has(key)) {
      headers.set(key, value);
    }
  }
  return fetch(url, { ...options, headers });
}
