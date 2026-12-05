const nextAiHosts = ['pf7cgg38t0.doubao.link', 'pf7cgg38t0.feishuapp.com', 'pf7cgg38t0.feishu.link'];
const deployedApi = nextAiHosts.includes(window.location.hostname)
  ? '/app/app_17kd2rme8m7/api/feishu-task'
  : '';

export const feishuTaskApi = import.meta.env.VITE_FEISHU_TASK_API_URL?.replace(/\/$/, '') || deployedApi;

const sessionKey = 'next-ai.feishu-task-session';
let session = '';

export function getTaskSession() {
  try {
    return session || localStorage.getItem(sessionKey) || '';
  } catch {
    return session;
  }
}

export function setTaskSession(value: string) {
  session = value;
  try {
    if (value) localStorage.setItem(sessionKey, value);
    else localStorage.removeItem(sessionKey);
  } catch {
    // A browser that disables storage can still save during this visit.
  }
}

export class FeishuTaskError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function taskRequest<T>(
  path: string,
  payload: object,
  signal: AbortSignal,
  authorization?: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${feishuTaskApi}/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authorization ? { Authorization: `Bearer ${authorization}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
    });
  } catch {
    throw new FeishuTaskError('无法连接飞书任务服务，请重试。', 0);
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new FeishuTaskError(result?.error?.message || result?.message || '飞书任务服务暂时无法处理，请重试。', response.status);
  }
  return result as T;
}
