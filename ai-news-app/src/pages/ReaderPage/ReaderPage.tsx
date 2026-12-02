import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, RotateCw } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { categoryOf } from '@/lib/data';
import { handleExternal } from '@/lib/open-external';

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

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

export default function ReaderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { feed, loading } = useFeed();
  const article = feed?.articles.find((a) => a.id === id);

  const [loadedKey, setLoadedKey] = useState('');
  const [slowKey, setSlowKey] = useState('');
  const [nonce, setNonce] = useState(0);

  const host = article ? hostOf(article.url) : '';
  const canEmbed = !!host && !NON_EMBED.some((d) => host === d || host.endsWith(`.${d}`));
  const overseas = !!host && OVERSEAS.some((d) => host === d || host.endsWith(`.${d}`));
  // 用「文章 id + 重试序号」作为 iframe 的身份，加载态与超时提示都由它派生，避免 setState 级联
  const frameKey = article ? `${article.id}-${nonce}` : '';
  const frameLoading = !!article && loadedKey !== frameKey;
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
    if (!canEmbed || !frameKey) return;
    const t = setTimeout(() => setSlowKey(frameKey), 8000);
    return () => clearTimeout(t);
  }, [canEmbed, frameKey]);

  const retry = () => {
    setSlowKey('');
    setNonce((n) => n + 1);
  };

  /**
   * 跳外部浏览器：只开新窗口，绝不改动当前文档。
   *
   * 之前写成 window.open(url, '_blank', 'noopener,noreferrer')，带 noopener 时返回值
   * 永远是 null，于是每次都被判成「被拦截」再 location.assign(url)，等于把应用自己
   * 替换成外部页面 —— PWA / 应用内 WebView 没有返回键，用户就回不来了。
   * 现在被拦截时只复制链接 + 提示，应用始终留在原地。
   */
  const openExternal = () => {
    if (!article) return;
    // 万一容器把外部页开在同一窗口，压一条记录让系统返回键也能回到本页
    window.history.pushState(
      { ...(window.history.state as object | null), out: 1 },
      '',
      window.location.href,
    );
    handleExternal(article.url);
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
          aria-label="在浏览器打开"
          className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/10"
        >
          <ExternalLink className="h-4 w-4" />
        </button>
      </div>

      {!article && (
        <div className="p-10 text-center text-sm text-muted-foreground">
          {loading ? '加载中…' : '文章不存在或已下架。'}
        </div>
      )}

      {article && canEmbed && (
        <div className="relative h-[calc(100dvh-3.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))]">
          {frameLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-background text-xs text-muted-foreground">
              <RotateCw className="h-4 w-4 animate-spin" />
              正在打开 {host} …
            </div>
          )}
          <iframe
            key={frameKey}
            src={article.url}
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
          {!frameLoading && !slow && (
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
            <div className="text-[11px] font-medium text-muted-foreground">{host} 不支持应用内阅读</div>
            <h1 className="mt-2 text-lg font-semibold leading-snug">{article.title}</h1>
            {article.summary && (
              <p className="mt-3 text-sm leading-6 text-foreground/90">{article.summary}</p>
            )}
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {overseas
                ? '这是境外网站的原文，国内网络通常无法直接打开。上方中文摘要即为全文要点，如需看原文请切换到可访问境外网站的网络。'
                : '该来源禁止被其他页面嵌入，请在浏览器中打开原文；返回本应用不会丢失当前列表位置。'}
            </p>
            <a
              href={article.url}
              onClick={(e) => {
                e.preventDefault();
                openExternal();
              }}
              className="mt-3 block select-all break-all rounded-lg bg-muted px-3 py-2 text-[11px] leading-5 text-muted-foreground underline-offset-2 active:bg-muted/70 hover:underline"
            >
              {article.url}
            </a>
            <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
              应用内唤不起浏览器时，长按上面这条链接，选择「在浏览器中打开」即可。
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={openExternal}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
              >
                在浏览器打开 <ExternalLink className="h-4 w-4" />
              </button>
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
