import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, RotateCw } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { categoryOf } from '@/lib/data';
import { handleExternal, webUrl } from '@/lib/open-external';
import { ErrorBox } from '@/pages/HomePage/HomePage';

/** 明确禁止被 iframe 嵌入 / 依赖登录的来源，直接给出「去浏览器阅读」 */
const NON_EMBED = [
  'theverge.com',
  'openai.com',
  'huggingface.co',
  'arxiv.org',
  'x.com',
  'twitter.com',
  'youtube.com',
  'weixin.qq.com',
  'antigravity.google',
  'blog.google',
  'deepmind.google',
  'google.com',
  'geekpark.net',
];

/** 境外来源：国内网络通常打不开，页面里提前说明，免得用户以为是本站的问题 */
const OVERSEAS = [
  'openai.com',
  'huggingface.co',
  'arxiv.org',
  'theverge.com',
  'antigravity.google',
  'blog.google',
  'deepmind.google',
  'google.com',
];

export default function ReaderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { feed, error, loading } = useFeed();
  const article = feed?.articles.find((a) => a.id === id);

  const [loadedKey, setLoadedKey] = useState('');
  const [slowKey, setSlowKey] = useState('');
  const [nonce, setNonce] = useState(0);

  const url = article ? webUrl(article.url) : null;
  const host = url?.hostname.replace(/^www\./, '') ?? '';
  const canEmbed = url && url.origin !== window.location.origin
    && !NON_EMBED.some((d) => host === d || host.endsWith(`.${d}`));
  const overseas = !!host && OVERSEAS.some((d) => host === d || host.endsWith(`.${d}`));
  // 用「文章 id + 重试序号」作为 iframe 的身份，加载态与超时提示都由它派生，避免 setState 级联
  const frameKey = article ? `${article.id}-${nonce}` : '';
  const frameLoading = canEmbed && loadedKey !== frameKey;
  const slow = !!frameKey && slowKey === frameKey;

  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof idx === 'number' && idx > 0) navigate(-1);
    else navigate('/', { replace: true });
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!frameLoading) return;
    const t = setTimeout(() => setSlowKey(frameKey), 8000);
    return () => clearTimeout(t);
  }, [frameLoading, frameKey]);

  const retry = () => {
    setSlowKey('');
    setNonce((n) => n + 1);
  };

  const openExternal = () => {
    if (url) void handleExternal(url.href);
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-30 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center gap-2 border-b border-border/70 bg-background/95 px-3 pt-[env(safe-area-inset-top)] backdrop-blur">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-sm text-foreground transition hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" /> 返回
        </button>
        <div className="min-w-0 flex-1 text-center">
          <div className="truncate text-xs font-medium text-muted-foreground">
            {article ? `${article.source} · ${categoryOf(article)}` : '阅读原文'}
          </div>
        </div>
        <button
          type="button"
          onClick={openExternal}
          disabled={!url}
          aria-label="在浏览器打开"
          className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/10"
        >
          <ExternalLink className="h-4 w-4" />
        </button>
      </div>

      {error && <div className="p-4"><ErrorBox message={error} /></div>}
      {!article && !error && (
        <div className="p-10 text-center text-sm text-muted-foreground">
          {loading ? '加载中…' : '文章不存在或已下架。'}
        </div>
      )}

      {article && url && canEmbed && (
        <div className="relative h-[calc(100dvh-3.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))]">
          {frameLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-background text-xs text-muted-foreground">
              <RotateCw className="h-4 w-4 animate-spin" />
              正在打开 {host} …
            </div>
          )}
          <iframe
            key={frameKey}
            src={url.href}
            title={article.title}
            onLoad={() => setLoadedKey(frameKey)}
            referrerPolicy="no-referrer"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            className="h-full w-full border-0 bg-background"
          />
          {/* 左缘留一条透明感应带承接滑动返回 */}
          <div
            aria-hidden
            className="absolute bottom-0 left-0 top-0 z-20 w-8"
            style={{ touchAction: 'pan-y' }}
          />
          {/* 部分站点被嵌入后只显示空白/拒绝连接，常驻一个入口让用户能转去浏览器 */}
          {!frameLoading && (
            <button
              type="button"
              onClick={openExternal}
              className="absolute bottom-[calc(1rem+env(safe-area-inset-bottom))] right-3 z-20 inline-flex items-center gap-1 rounded-full bg-foreground/90 px-3 py-2 text-xs font-medium text-background shadow-lg backdrop-blur"
            >
              去浏览器打开 <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
          {slow && frameLoading && (
            <div className="absolute inset-x-4 bottom-4 z-10 rounded-xl border border-border bg-card/95 p-3 text-center text-xs text-muted-foreground shadow-lg">
              加载较慢或该来源不允许内嵌
              <div className="mt-2 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={retry}
                  className="rounded-full border border-border px-3 py-1"
                >
                  重试
                </button>
                <button
                  type="button"
                  onClick={openExternal}
                  className="rounded-full bg-primary px-3 py-1 text-white"
                >
                  去浏览器
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {article && !canEmbed && (
        <div className="mx-auto w-full max-w-3xl px-4 py-6">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="text-[11px] font-medium text-muted-foreground">
              {url ? `${host} · 请在浏览器中阅读` : '原文链接不可用'}
            </div>
            <h1 className="mt-2 text-lg font-semibold leading-snug">{article.title}</h1>
            {article.summary && (
              <p className="mt-3 text-sm leading-6 text-foreground/90">{article.summary}</p>
            )}
            {url && (
              <>
                {overseas && (
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    如无法打开原文，请检查当前网络能否访问该网站。
                  </p>
                )}
                <a
                  href={url.href}
                  onClick={(e) => {
                    e.preventDefault();
                    openExternal();
                  }}
                  className="mt-3 block select-all break-all rounded-lg bg-muted px-3 py-2 text-[11px] leading-5 text-muted-foreground underline-offset-2 active:bg-muted/70 hover:underline"
                >
                  {url.href}
                </a>
                <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
                  应用内唤不起浏览器时，长按上面这条链接，选择「在浏览器中打开」即可。
                </p>
              </>
            )}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              {url && (
                <button
                  type="button"
                  onClick={openExternal}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
                >
                  在浏览器打开 <ExternalLink className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium"
              >
                返回列表
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
