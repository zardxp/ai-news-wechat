import { Link, useSearchParams } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { Article, SLUG_TO_CATEGORY, categoryOf, isToday } from '@/lib/data';
import { ArticleCard } from '@/components/shared/ArticleCard';
import { CategoryTabs } from '@/components/shared/CategoryTabs';

const PAGE = 20;

export default function HomePage() {
  const { feed, error, loading } = useFeed();
  const [params] = useSearchParams();
  const cat = params.get('cat') ?? '';
  const categoryName = Object.hasOwn(SLUG_TO_CATEGORY, cat) ? SLUG_TO_CATEGORY[cat] : null;

  let list = feed?.articles ?? [];
  if (categoryName) list = list.filter((a) => categoryOf(a) === categoryName);
  const requestedCount = Number(params.get('n'));
  const showCount = Number.isSafeInteger(requestedCount) && requestedCount >= PAGE
    ? Math.min(requestedCount, list.length)
    : PAGE;
  const visible = list.slice(0, showCount);

  // 今日快讯：今天发布的，按时间倒序取 3 条
  const hero = categoryName ? [] : (feed?.articles ?? [])
    .filter((a) => isToday(a.published_at))
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .slice(0, 3);
  const counts = new Map<string, number>();
  for (const article of feed?.articles ?? []) {
    const category = categoryOf(article);
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  const moreParams = new URLSearchParams(params);
  moreParams.set('n', String(showCount + PAGE));

  return (
    <main className="mx-auto w-full max-w-3xl px-3.5 pb-6 pt-3 sm:px-4 sm:pt-4">
      {hero.length > 0 && (
        <section className="mb-4 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white shadow-lg sm:mb-5">
          <div className="flex items-center gap-2 px-3.5 pt-3.5 text-[11px] font-medium tracking-wide text-indigo-200 sm:px-4 sm:pt-4 sm:text-xs">
            <Zap className="h-3.5 w-3.5 shrink-0" /> 今日 AI 快讯 ·{' '}
            {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })}
          </div>
          <div className="divide-y divide-white/10">
            {hero.map((a, i) => (
              <Link key={a.id} to={`/a/${a.id}`} className="flex items-baseline gap-2.5 px-3.5 py-2.5 transition active:bg-white/10 sm:gap-3 sm:px-4 sm:py-3 sm:hover:bg-white/5">
                <span className="shrink-0 text-xl font-bold tabular-nums leading-none text-indigo-300/80 sm:text-2xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h2 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-[15px]">{a.title}</h2>
                  <p className="mt-1 truncate text-[11px] text-indigo-200/80 sm:text-xs">
                    {a.source} · {categoryOf(a)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CategoryTabs category={categoryName} />

      <div className="mt-3 flex items-center justify-between px-1 text-xs text-muted-foreground">
        <span>
          {categoryName ? `栏目：${categoryName}` : '最新资讯'} · 共 {list.length} 条
        </span>
        {!categoryName && feed && (
          <span className="hidden gap-3 sm:flex">
            {feed.categories.map((c) => (
              <span key={c}>
                {c.replace(/·.*/, '')} {counts.get(c) ?? 0}
              </span>
            ))}
          </span>
        )}
      </div>

      <section className="mt-3 flex flex-col gap-3">
        {loading && Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
        {error && <ErrorBox message={error} />}
        {!loading && !error && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            该栏目暂无内容，稍后再来看看。
          </div>
        )}
        {visible.map((a: Article) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </section>

      {showCount < list.length && (
        <div className="mt-5 text-center">
          <Link
            to={`?${moreParams.toString()}`}
            className="inline-flex rounded-full border border-border bg-card px-6 py-2 text-sm font-medium text-foreground transition hover:border-primary/50 hover:text-primary"
          >
            加载更多（还有 {list.length - showCount} 条）
          </Link>
        </div>
      )}
    </main>
  );
}

export function CardSkeleton() {
  return (
    <div className="flex gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <div className="flex-1 space-y-2.5">
        <div className="h-4 w-16 animate-pulse rounded bg-muted" />
        <div className="h-5 w-11/12 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
      </div>
      <div className="h-20 w-20 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
      内容加载失败：{message}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-destructive px-4 py-1.5 text-xs font-medium text-white"
        >
          重新加载
        </button>
      </div>
    </div>
  );
}
