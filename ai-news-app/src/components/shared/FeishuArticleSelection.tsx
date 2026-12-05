import { useEffect, useRef, useState, type RefObject } from 'react';
import { Highlighter } from 'lucide-react';
import { showToast } from '@/lib/clipboard';
import { feishuTaskApi, FeishuTaskError, getTaskSession, setTaskSession, taskRequest } from '@/lib/feishu-tasks';

interface Excerpt {
  text: string;
  id: string;
  x: number;
  y: number;
}

interface Authorization {
  request: string;
  url: string;
  expiresAt: number;
  intervalMs: number;
}

type SaveState =
  | { status: 'ready' }
  | { status: 'saving' }
  | { status: 'authorize'; url: string }
  | { status: 'saved'; url: string }
  | { status: 'failed'; message: string };

async function authorize(signal: AbortSignal, showLink: (url: string) => void) {
  const auth = await taskRequest<Authorization>('authorization', {}, signal);
  const url = new URL(auth.url);
  if (url.protocol !== 'https:' || !['accounts.feishu.cn', 'open.feishu.cn'].includes(url.hostname)) {
    throw new Error('无法打开飞书授权页，请重试。');
  }
  showLink(url.href);
  let wait = auth.intervalMs;
  while (Date.now() < auth.expiresAt && !signal.aborted) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, wait));
    signal.throwIfAborted();
    if (Date.now() >= auth.expiresAt) break;
    const result = await taskRequest<{ session?: string; intervalMs?: number }>(
      'authorization/status', { request: auth.request, intervalMs: wait }, signal,
    );
    if (result.session) {
      setTaskSession(result.session);
      return result.session;
    }
    wait = result.intervalMs ?? wait;
  }
  throw new Error('飞书授权已过期，请重试。');
}

export function FeishuArticleSelection({ title, content }: { title: string; content: RefObject<HTMLDivElement | null> }) {
  const request = useRef<AbortController | null>(null);
  const [excerpt, setExcerpt] = useState<Excerpt | null>(null);
  const [state, setState] = useState<SaveState>({ status: 'ready' });

  useEffect(() => {
    if (!feishuTaskApi || state.status !== 'ready') return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed || !selection.rangeCount) {
          setExcerpt(null);
          return;
        }
        const range = selection.getRangeAt(0);
        const text = selection.toString().trim();
        if (!text || !content.current?.contains(range.commonAncestorContainer)) {
          setExcerpt(null);
          return;
        }
        const rect = range.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
          setExcerpt(null);
          return;
        }
        const x = Math.min(Math.max(rect.left + rect.width / 2, 110), window.innerWidth - 110);
        const y = rect.top > 60 ? rect.top - 8 : rect.bottom + 50;
        setExcerpt((previous) => ({
          text, x, y, id: previous?.text === text ? previous.id : crypto.randomUUID(),
        }));
      });
    };
    document.addEventListener('selectionchange', update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('selectionchange', update);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [content, state.status]);

  useEffect(() => () => request.current?.abort(), []);

  function dismiss() {
    request.current?.abort();
    request.current = null;
    window.getSelection()?.removeAllRanges();
    setExcerpt(null);
    setState({ status: 'ready' });
  }

  async function save() {
    if (request.current) return;
    if (!excerpt) {
      showToast('拖选或长按选中一段正文，再点「保存到飞书任务」。');
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    const payload = { title, text: excerpt.text, url: window.location.origin + window.location.pathname, id: excerpt.id };
    const create = (token: string) => taskRequest<{ url: string }>('tasks', payload, signal, token);
    const getAuthorization = () => authorize(signal, (url) => setState({ status: 'authorize', url }));
    setState({ status: 'saving' });
    try {
      const session = getTaskSession();
      let result;
      if (session) {
        try {
          result = await create(session);
        } catch (error) {
          if (!(error instanceof FeishuTaskError) || error.status !== 401) throw error;
          setTaskSession('');
        }
      }
      if (!result) {
        const token = await getAuthorization();
        signal.throwIfAborted();
        setState({ status: 'saving' });
        result = await create(token);
      }
      signal.throwIfAborted();
      setState({ status: 'saved', url: result.url });
    } catch (error) {
      if (!signal.aborted) {
        setState({ status: 'failed', message: error instanceof Error ? error.message : '保存失败，请重试。' });
      }
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  const action = 'rounded-md bg-[#9c3224] px-4 py-2 text-sm font-semibold text-white hover:bg-[#842a1e]';

  if (!feishuTaskApi) return null;

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#dbb5ac] px-3 py-1.5 text-sm font-medium text-[#8e3024] hover:bg-[#f8ece7]"
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => void save()}
        disabled={state.status === 'saving' || state.status === 'authorize' || state.status === 'saved'}
      >
        <Highlighter aria-hidden="true" className="h-4 w-4" /> 划线存飞书任务
      </button>
      {excerpt && (state.status === 'ready' ? (
        <div className="fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex justify-center sm:inset-auto sm:left-(--selection-x) sm:top-(--selection-y) sm:-translate-x-1/2 sm:-translate-y-full"
          style={{ '--selection-x': `${excerpt.x}px`, '--selection-y': `${excerpt.y}px` } as React.CSSProperties}>
          <button type="button" className={`${action} shadow-lg`} onPointerDown={(event) => event.preventDefault()} onClick={() => void save()}>
            保存到飞书任务
          </button>
        </div>
      ) : (
        <div className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm rounded-xl border border-stone-200 bg-white p-4 shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-stone-800" role="status">
              {state.status === 'saving' && '正在保存到飞书任务…'}
              {state.status === 'authorize' && '请授权飞书。完成后回到这里，划线会自动保存。'}
              {state.status === 'saved' && '已保存到飞书任务'}
              {state.status === 'failed' && state.message}
            </p>
            {state.status !== 'saving' && <button type="button" className="shrink-0 text-sm text-stone-600 underline" onClick={dismiss}>
              {state.status === 'saved' ? '关闭' : '取消'}
            </button>}
          </div>
          {state.status === 'authorize' && <a href={state.url} target="_blank" rel="noopener noreferrer" className={`${action} mt-3 inline-block`}>打开飞书授权</a>}
          {state.status === 'saved' && <a href={state.url} target="_blank" rel="noopener noreferrer" className={`${action} mt-3 inline-block`}>打开任务</a>}
          {state.status === 'failed' && <button type="button" className={`${action} mt-3`} onClick={() => void save()}>重试</button>}
        </div>
      ))}
    </>
  );
}
