import { estimateMinutes } from '@/lib/estimate.mjs';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { type Article, articleUpdateTime, coverUrl, extractArticleLabs, getCategoryMeta } from '@/lib/data';
import { cn } from '@/lib/utils';

export function CategoryBadge({ name }: { name: string }) {
  const meta = getCategoryMeta(name);
  return (
    <span
      className="inline-flex items-center rounded-sm px-1.5 py-0.5 text-[11px] font-bold tracking-tight"
      style={{
        backgroundColor: meta.softBg,
        color: meta.badgeText,
        border: `1px solid ${meta.border}`,
      }}
    >
      {name}
    </span>
  );
}

const articleYearFormat = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric' });
const articleTimeFormat = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long', day: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function ArticleTime({ article }: { article: Article }) {
  const timestamp = articleUpdateTime(article);
  const fullTime = articleTimeFormat.format(new Date(timestamp));
  const shortTime = fullTime.replace(articleYearFormat.format(), '');
  const label = article.updated_at ? '更新' : '发布';
  return (
    <time dateTime={timestamp} className="break-keep tabular-nums" title={`北京时间 ${fullTime}`}>
      {shortTime} {label} · 约 {estimateMinutes(article)} 分钟
    </time>
  );
}

export function ArticleCard({ article, compact = false }: { article: Article; compact?: boolean }) {
  const labs = extractArticleLabs(article).slice(0, 2);
  return (
    <Link
      to={`/a/${article.id}`}
      className={cn(
        'group grid min-w-0 gap-3 rounded-lg border border-slate-200/90 bg-white p-3.5 transition active:bg-slate-50 sm:gap-4 sm:p-4 sm:hover:-translate-y-0.5 sm:hover:border-blue-300/80 sm:hover:shadow-md',
        compact ? 'grid-cols-[1fr_4.5rem]' : 'grid-cols-[1fr_5.5rem] sm:grid-cols-[1fr_7.5rem]',
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <CategoryBadge name={article.category} />
          {article.is_top && (
            <span className="rounded-sm bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-[#ea580c]">
              头条
            </span>
          )}
          <ArticleTime article={article} />
        </div>
        <h3
          className={cn(
            'mt-1.5 font-extrabold leading-snug text-slate-950 transition group-hover:text-[#1d4ed8]',
            compact ? 'text-base' : 'text-[17px] sm:text-lg',
          )}
        >
          {article.title}
          <ArrowUpRight className="ml-1 inline h-3.5 w-3.5 align-baseline text-slate-400 group-hover:text-[#1d4ed8]" aria-hidden="true" />
        </h3>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{article.summary}</p>}
        {!compact && labs.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {labs.map((lab) => (
              <span
                key={lab.slug}
                className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600"
              >
                #{lab.shortLabel}
              </span>
            ))}
          </div>
        )}
      </div>
      <img
        src={coverUrl(article)}
        alt={article.cover_caption ?? article.title}
        loading="lazy"
        className="aspect-[4/3] w-full self-start rounded-md object-cover"
      />
    </Link>
  );
}
