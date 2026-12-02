import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ExternalLink, Link2, Share2 } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { categoryOf, relTime } from '@/lib/data';
import { copyText, showToast } from '@/lib/open-external';
import { ArticleCard, CategoryBadge } from '@/components/shared/ArticleCard';
import { CardSkeleton, ErrorBox } from '@/pages/HomePage/HomePage';

export default function ArticlePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { feed, error, loading } = useFeed();
  const [toast, setToast] = useState<{ id: string; kind: 'copied' | 'shared' } | null>(null);

  // 返回列表时保留来源页（栏目 / 已加载条数 / 滚动位置），无站内上一页时回首页
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof idx === 'number' && idx > 0) navigate(-1);
    else navigate('/', { replace: true });
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const flash = (kind: 'copied' | 'shared') => setToast({ id: id ?? '', kind });
  const copied = toast?.id === id && toast.kind === 'copied';
  const shared = toast?.id === id && toast.kind === 'shared';

  const article = feed?.articles.find((a) => a.id === id);
  const published = article ? relTime(article.published_at) : '';
  const related = feed && article ? feed.articles.filter((a) => a.id !== article.id && categoryOf(a) === categoryOf(article)).slice(0, 3) : [];

  const copy = async () => {
    if (await copyText(window.location.href)) flash('copied');
    else showToast('无法复制链接，请从地址栏复制');
  };

  const share = async () => {
    if (!article) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, url: window.location.href });
        flash('shared');
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    await copy();
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-3.5 pb-6 sm:px-4">
      <div className="flex items-center justify-between py-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> 返回
        </button>
        <button
          type="button"
          onClick={share}
          disabled={!article}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/50 hover:text-primary"
        >
          {shared || copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />} {shared ? '已分享' : copied ? '链接已复制' : '分享'}
        </button>
      </div>

      {loading && <div className="mt-4 space-y-3">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>}
      {error && <ErrorBox message={error} />}
      {!loading && !error && !article && (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          文章不存在或已下架。
        </div>
      )}

      {article && (
        <article className="pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge name={categoryOf(article)} />
            {article.is_top && <span className="text-[11px] font-medium text-orange-600">置顶</span>}
          </div>
          <h1 className="mt-2.5 text-xl font-bold leading-snug tracking-tight sm:mt-3 sm:text-[28px]">{article.title}</h1>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">{article.source}</span>
            {published && (
              <>
                <span className="h-1 w-1 rounded-full bg-border" />
                <span>{published}</span>
                <span className="h-1 w-1 rounded-full bg-border" />
                <span>{new Date(article.published_at).toLocaleDateString('zh-CN')}</span>
              </>
            )}
          </div>

          {article.cover && (
            <img
              key={article.cover}
              src={article.cover}
              alt=""
              referrerPolicy="no-referrer"
              className="mt-4 aspect-[16/9] w-full rounded-2xl object-cover"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          )}

          <section className="mt-5 rounded-2xl border border-primary/15 bg-primary/5 p-4">
            <div className="mb-1.5 text-xs font-semibold tracking-wide text-primary">摘要</div>
            <p className="text-[15px] leading-7 text-foreground/90">{article.summary || '该来源未提供摘要，请阅读原文。'}</p>
          </section>

          <div className="mt-4 text-sm leading-7 text-muted-foreground">
            本文为自动聚合的资讯摘要，全文请前往来源页面阅读。
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(`/read/${article.id}`)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:bg-primary"
            >
              阅读原文 · {article.source} <ExternalLink className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition hover:border-primary/50 hover:text-primary"
            >
              {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />} {copied ? '已复制' : '复制链接'}
            </button>
          </div>

          {related.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-base font-semibold">相关阅读</h2>
              <div className="flex flex-col gap-3">
                {related.map((a) => (
                  <ArticleCard key={a.id} article={a} compact />
                ))}
              </div>
            </section>
          )}
        </article>
      )}
    </main>
  );
}
