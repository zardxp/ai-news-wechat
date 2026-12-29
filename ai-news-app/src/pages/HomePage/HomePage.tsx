import { publicationHour } from '@/lib/estimate.mjs';
import { nightEdition } from '@/lib/reading.mjs';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { useReading } from '@/hooks/use-reading';
import {
  LAB_FILTERS,
  SLUG_TO_CATEGORY,
  SLUG_TO_LAB,
  articleUpdateDate,
  briefUpdateDate,
  coverUrl,
  extractArticleLabs,
  formatDate,
  getCategoryMeta,
  matchLabFilter,
  type Article,
} from '@/lib/data';
import { ArticleCard, ArticleTime, CategoryBadge } from '@/components/shared/ArticleCard';
import { BriefsSection } from '@/components/shared/BriefsSection';
import { CategoryTabs } from '@/components/shared/CategoryTabs';
import { cn } from '@/lib/utils';

const PAGE = 20;

export default function HomePage() {
  const { feed, error, loading } = useFeed();
  const homeReadingId = feed?.edition ? `${feed.edition.split('-').join('')}-home-briefs` : undefined;
  useReading(homeReadingId);
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? '';
  const category = Object.hasOwn(SLUG_TO_CATEGORY, cat) ? SLUG_TO_CATEGORY[cat] : null;
  const labParam = params.get('lab') ?? '';
  const lab = Object.prototype.hasOwnProperty.call(SLUG_TO_LAB, labParam) ? labParam : '';
  const date = params.get('date') ?? '';
  const articles = feed?.articles ?? [];
  const allBriefs = feed?.briefs ?? [];

  const categoryArticles = category ? articles.filter((article) => article.category === category) : articles;
  const labFilteredArticles = lab
    ? categoryArticles.filter((article) => matchLabFilter(article, lab))
    : categoryArticles;

  const categoryBriefs = category ? allBriefs.filter((brief) => brief.category === category) : allBriefs;
  const labFilteredBriefs = lab
    ? categoryBriefs.filter((brief) => matchLabFilter(brief, lab))
    : categoryBriefs;

  const dates = [
    ...new Set([
      ...labFilteredArticles.map(articleUpdateDate),
      ...labFilteredBriefs.map(briefUpdateDate),
    ]),
  ].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));

  const list = date ? labFilteredArticles.filter((article) => articleUpdateDate(article) === date) : labFilteredArticles;
  const filteredBriefs = date
    ? labFilteredBriefs.filter((brief) => briefUpdateDate(brief) === date)
    : labFilteredBriefs;

  const editionPrefix = `${feed?.edition.replaceAll('-', '') ?? ''}-`;
  const showHero = !category && !date && !lab;
  const editionArticles = showHero ? list.filter((article) => article.id.startsWith(editionPrefix)) : [];
  const topInEdition = editionArticles.filter((article) => article.is_top);
  const extraFocus = editionArticles.filter((article) => !article.is_top).slice(0, Math.max(0, 4 - topInEdition.length));
  const nightLead = topInEdition.find(a => nightEdition(a.published_at));
  const nightStories = editionArticles.filter(a => nightEdition(a.published_at) && !a.is_top);
  const featured = nightLead && nightStories.length >= 3
    ? [nightLead, ...nightStories.slice(0, 3)]
    : showHero ? [...topInEdition, ...extraFocus].slice(0, 4) : [];
  const featuredIds = new Set(featured.map((article) => article.id));
  const visible = list.filter((article) => !featuredIds.has(article.id));
  const [lead, ...highlights] = featured;

  const slot = lead ? publicationHour(lead.published_at) : '';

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

  const categoryMeta = category ? getCategoryMeta(category) : null;

  const makeLabHref = (nextLab: string) => {
    const next = new URLSearchParams();
    if (cat && category) next.set('cat', cat);
    if (date) next.set('date', date);
    if (nextLab) next.set('lab', nextLab);
    return next.size ? `/?${next.toString()}` : '/';
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2 pb-4 pt-6 sm:pt-9">
        <div className="min-w-0">
          <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl">
            {category ?? '大模型前线'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            {categoryMeta
              ? categoryMeta.description
              : '紧盯 OpenAI · Claude · Gemini · Grok 与全球 AI 激变'}
          </p>
        </div>
        {feed && (
          <time dateTime={feed.edition} className="pb-1 font-mono text-xs font-medium text-slate-500 sm:text-sm">
            {formatDate(feed.edition)}
          </time>
        )}
      </div>

      <CategoryTabs category={category} date={date} lab={lab} />

      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white/70 px-2 py-2.5 sm:px-3" aria-label="焦点阵营筛选">
        <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-slate-500">
          <Flame className="h-3.5 w-3.5 text-[#ea580c]" aria-hidden="true" />
          焦点阵营
        </span>
        <Link
          to={makeLabHref('')}
          className={cn(
            'rounded-md px-2.5 py-1 text-xs font-semibold transition',
            !lab
              ? 'bg-[#1d4ed8] text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-950',
          )}
        >
          全部阵营
        </Link>
        {LAB_FILTERS.map((item) => {
          const active = lab === item.slug;
          return (
            <Link
              key={item.slug}
              to={makeLabHref(active ? '' : item.slug)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-semibold transition',
                active
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1d4ed8]',
              )}
            >
              {item.shortLabel}
            </Link>
          );
        })}
      </div>

      {error && <div className="mt-6"><ErrorBox message={error} /></div>}
      {loading && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}
        </div>
      )}

      {lead && (
        <section aria-label={nightLead ? "睡前轻读" : "本期重磅"} className="mt-6 grid gap-5 border-b border-slate-200 pb-6 lg:grid-cols-[1.65fr_1fr]">
          <Link
            to={`/a/${lead.id}`}
            className="group relative isolate flex min-h-[21rem] flex-col justify-end overflow-hidden rounded-xl bg-[#0f172a] p-5 text-white shadow-sm sm:p-7"
          >
            <img
              src={coverUrl(lead)}
              alt={lead.cover_caption ?? lead.title}
              fetchPriority="high"
              className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/20" />
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              {nightEdition(lead.published_at)
                ? <span className="rounded bg-[#33445b] px-2 py-0.5 text-amber-100">22:00 · 睡前轻读</span>
                : <span className="rounded bg-[#ea580c] px-2 py-0.5 text-white">{slot === '04' ? '早报头条' : '重磅头条'}</span>}
              <span className="rounded bg-white/15 px-2 py-0.5 text-blue-100 backdrop-blur-xs">
                {lead.category}
              </span>
              {extractArticleLabs(lead).slice(0, 2).map((tag) => (
                <span key={tag.slug} className="rounded bg-slate-900/70 px-2 py-0.5 font-mono text-slate-200">
                  #{tag.shortLabel}
                </span>
              ))}
              <span className="text-slate-200"><ArticleTime article={lead} /></span>
            </div>
            <h2 className="mt-2.5 max-w-2xl text-2xl font-black leading-tight tracking-tight group-hover:underline sm:text-[34px]">
              {lead.title}
            </h2>
            <p className="mt-2.5 line-clamp-3 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">
              {lead.summary}
            </p>
          </Link>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1d4ed8]">{nightLead ? '今夜短读' : slot === '04' ? '晨间三则' : '今日焦点速递'}</span>
              <span className="font-mono text-[11px] text-slate-400">{highlights.length} 篇精选</span>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-3">
              {highlights.map((article) => (
                <Link
                  key={article.id}
                  to={`/a/${article.id}`}
                  className="group flex flex-1 flex-col justify-center rounded-lg border border-slate-200 bg-white p-3.5 transition hover:border-blue-300 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <CategoryBadge name={article.category} />
                    {article.is_top && (
                      <span className="rounded-sm bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-[#ea580c]">
                        头条
                      </span>
                    )}
                    <ArticleTime article={article} />
                  </div>
                  <h3 className="mt-1.5 text-base font-extrabold leading-snug text-slate-950 group-hover:text-[#1d4ed8]">
                    {article.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">{article.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {!loading && !error && filteredBriefs.length > 0 && (
        <BriefsSection
          briefs={filteredBriefs}
          category={category}
          labLabel={lab ? SLUG_TO_LAB[lab]?.shortLabel : undefined}
        />
      )}

      {!loading && !error && (
        <section className="mt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2 className="text-xl font-extrabold text-slate-950">
                {category ? `${category}动态` : lab ? `${SLUG_TO_LAB[lab]?.shortLabel ?? ''} 专题流` : '最新资讯流'}
              </h2>
              <span className="font-mono text-xs text-slate-500">共 {list.length} 篇深度</span>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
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
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900"
              >
                <option value="">全部日期</option>
                {date && !dates.includes(date) && <option value={date}>该日期暂无内容</option>}
                {dates.map((day) => <option key={day} value={day}>{formatDate(day)}</option>)}
              </select>
            </label>
          </div>
          {list.length === 0 && filteredBriefs.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">当前筛选条件下暂无内容。</p>}
          {[...groups].map(([day, entries]) => (
            <section key={day} className="mb-7">
              <h3 className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-2 text-sm font-bold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-[#1d4ed8]" aria-hidden="true" />
                <time dateTime={day}>{formatDate(day)}</time>
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {entries.map((article) => <ArticleCard key={article.id} article={article} />)}
              </div>
            </section>
          ))}
          {count < visible.length && (
            <Link
              to={`?${more.toString()}`}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-50"
            >
              加载更多 <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </section>
      )}
    </main>
  );
}

export function CardSkeleton() {
  return <div className="h-28 animate-pulse rounded-lg bg-slate-200/80" aria-hidden="true" />;
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-5 text-sm text-red-900">
      内容加载失败（{message}）
      <button type="button" onClick={() => window.location.reload()} className="ml-3 font-bold underline">重新加载</button>
    </div>
  );
}
