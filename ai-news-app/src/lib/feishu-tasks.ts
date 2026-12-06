const nextAiHosts = ['pf7cgg38t0.doubao.link', 'pf7cgg38t0.feishuapp.com', 'pf7cgg38t0.feishu.link'];
const taskAppPath = '/app/app_17kd2rme8m7';
const deployedApi = (nextAiHosts.includes(window.location.hostname)
  || window.location.pathname.startsWith('/app/app_17keb7xzvar/')
  || window.location.pathname.startsWith('/app/app_17k2re49n4a/'))
  ? `${taskAppPath}/api/feishu-task`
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

function readCsrfCookie() {
  const prefix = 'suda-csrf-token=';
  const cookie = document.cookie.split('; ').find((value) => value.startsWith(prefix));
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : '';
}

export async function taskRequest<T>(
  path: string,
  payload: object,
  signal: AbortSignal,
  authorization?: string,
): Promise<T> {
  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(25_000)]);
  let response: Response;
  try {
    let csrf = '';
    if (feishuTaskApi === deployedApi && deployedApi) {
      csrf = readCsrfCookie();
      if (!csrf) {
        await fetch(taskAppPath, { cache: 'no-store', signal: requestSignal });
        csrf = readCsrfCookie();
      }
      if (!csrf) throw new FeishuTaskError('飞书会话尚未就绪，请重新打开 Next AI 后重试。', 403);
    }
    response = await fetch(`${feishuTaskApi}/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(csrf ? { 'X-Suda-Csrf-Token': csrf } : {}),
        ...(authorization ? { Authorization: `Bearer ${authorization}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: requestSignal,
    });
  } catch (error) {
    if (error instanceof FeishuTaskError) throw error;
    throw new FeishuTaskError('无法连接飞书任务服务，请重试。', 0);
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new FeishuTaskError(result?.error?.message || result?.message || '飞书任务服务暂时无法处理，请重试。', response.status);
  }
  return result as T;
}
