import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { SLUG_TO_CATEGORY, articleUpdateDate, coverUrl, formatDate, readingMinutes, type Article } from '@/lib/data';
import { ArticleCard, CategoryBadge } from '@/components/shared/ArticleCard';
import { CategoryTabs } from '@/components/shared/CategoryTabs';

const PAGE = 20;

export default function HomePage() {
  const { feed, error, loading } = useFeed();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? '';
  const category = Object.hasOwn(SLUG_TO_CATEGORY, cat) ? SLUG_TO_CATEGORY[cat] : null;
  const date = params.get('date') ?? '';
  const articles = feed?.articles ?? [];
  const categoryArticles = category ? articles.filter((article) => article.category === category) : articles;
  const dates = [...new Set(categoryArticles.map(articleUpdateDate))];
  const list = date ? categoryArticles.filter((article) => articleUpdateDate(article) === date) : categoryArticles;
  const editionPrefix = `${feed?.edition.replaceAll('-', '') ?? ''}-`;
  const featured = category || date ? [] : list.filter((article) => article.is_top && article.id.startsWith(editionPrefix));
  const featuredIds = new Set(featured.map((article) => article.id));
  const visible = list.filter((article) => !featuredIds.has(article.id));
  const [lead, ...highlights] = featured;
  const requested = Number(params.get('n'));
  const count = Number.isSafeInteger(requested) && requested >= PAGE ? requested : PAGE;
  const more = new URLSearchParams(params);
  more.set('n', String(count + PAGE));
  const groups = new Map<string, Article[]>();
  for (const article of visible.slice(0, count)) {
    const day = articleUpdateDate(article);
    const group = groups.get(day);
    if (group) group.push(article);
    else groups.set(day, [article]);
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2 pb-5 pt-7 sm:pt-10">
        <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">{category ?? 'AI 资讯日刊'}</h1>
        {feed && <time dateTime={feed.edition} className="pb-1 text-sm text-stone-600">{formatDate(feed.edition)}</time>}
      </div>
      <CategoryTabs category={category} date={date} />
      {error && <div className="mt-6"><ErrorBox message={error} /></div>}
      {loading && <div className="mt-6 grid gap-4 sm:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}</div>}
      {lead && (
        <section aria-label="本期重点" className="mt-6 grid gap-5 border-b border-stone-300 pb-6 lg:grid-cols-[1.85fr_1fr]">
          <Link to={`/a/${lead.id}`} className="group relative isolate flex min-h-[20rem] flex-col justify-end overflow-hidden rounded-sm bg-[#1c2735] p-5 text-white sm:p-7">
            <img src={coverUrl(lead)} alt={lead.cover_caption ?? lead.title} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/65 to-black/15" />
            <p className="text-xs font-semibold text-orange-200">{lead.category} · {readingMinutes(lead)} 分钟</p>
            <h2 className="mt-2 max-w-xl text-2xl font-black leading-tight group-hover:underline sm:text-4xl">{lead.title}</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-stone-100 sm:text-base">{lead.summary}</p>
          </Link>
          <div className="flex flex-col justify-center divide-y divide-stone-300">
            {highlights.map((article) => (
              <Link key={article.id} to={`/a/${article.id}`} className="group py-4 first:pt-0 last:pb-0">
                <div className="mb-1 text-xs"><CategoryBadge name={article.category} /></div>
                <h2 className="text-lg font-bold leading-snug group-hover:text-[#9c3224]">{article.title}</h2>
                <p className="mt-1 text-sm leading-6 text-stone-600">{article.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      {!loading && !error && (
        <section className="mt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2 className="text-xl font-bold">{category ? '栏目文章' : '文章归档'}</h2>
              <span className="text-xs text-stone-600">共 {list.length} 篇</span>
            </div>
            <label className="flex items-center gap-2 text-sm text-stone-700">
              更新日期
              <select
                value={date}
                onChange={(event) => {
                  const next = new URLSearchParams(params);
                  if (event.target.value) next.set('date', event.target.value);
                  else next.delete('date');
                  next.delete('n');
                  setParams(next);
                }}
                className="rounded border border-stone-300 bg-white px-2 py-1.5"
              >
                <option value="">全部日期</option>
                {date && !dates.includes(date) && <option value={date}>该日期暂无文章</option>}
                {dates.map((day) => <option key={day} value={day}>{formatDate(day)}</option>)}
              </select>
            </label>
          </div>
          {list.length === 0 && <p className="text-sm text-stone-600">暂无符合筛选条件的文章。</p>}
          {[...groups].map(([day, entries]) => (
            <section key={day} className="mb-7">
              <h3 className="mb-3 border-b border-stone-300 pb-2 text-base font-bold text-stone-800">
                <time dateTime={day}>{formatDate(day)}</time>
              </h3>
              <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
                {entries.map((article) => <ArticleCard key={article.id} article={article} />)}
              </div>
            </section>
          ))}
          {count < visible.length && (
            <Link to={`?${more.toString()}`} className="mt-5 inline-flex items-center gap-2 font-medium text-[#9c3224]">加载更多 <ArrowRight className="h-4 w-4" /></Link>
          )}
        </section>
      )}
    </main>
  );
}

export function CardSkeleton() {
  return <div className="h-24 animate-pulse rounded-sm bg-stone-200" aria-hidden="true" />;
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-sm border border-red-300 bg-red-50 p-5 text-sm text-red-900">
      内容加载失败（{message}）
      <button type="button" onClick={() => window.location.reload()} className="ml-3 font-bold underline">重新加载</button>
    </div>
  );
}
