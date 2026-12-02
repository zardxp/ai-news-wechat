import { Link } from 'react-router-dom';
import { ExternalLink, Flame } from 'lucide-react';
import { Article, categoryOf, relTime } from '@/lib/data';
import { CATEGORY_SLUGS } from '@/lib/data';
import { cn } from '@/lib/utils';
import { handleExternal } from '@/lib/open-external';

export function CategoryBadge({ name, className }: { name: string; className?: string }) {
  const slug = CATEGORY_SLUGS[name] ?? 'models';
  const tone: Record<string, string> = {
    models: 'bg-sky-50 text-sky-700',
    tools: 'bg-emerald-50 text-emerald-700',
    opensource: 'bg-violet-50 text-violet-700',
    policy: 'bg-amber-50 text-amber-700',
  };
  return (
    <span className={cn('inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium', tone[slug], className)}>
      {name}
    </span>
  );
}

export function ArticleCard({ article, compact = false }: { article: Article; compact?: boolean }) {
  const cat = categoryOf(article);
  return (
    <Link
      to={`/a/${article.id}`}
      className="group flex gap-3 rounded-2xl border border-border/70 bg-card p-3.5 transition active:bg-muted/40 sm:p-4 sm:hover:-translate-y-0.5 sm:hover:border-primary/40 sm:hover:shadow-md"
    >
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <CategoryBadge name={cat} />
          {article.is_top && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-orange-600">
              <Flame className="h-3 w-3" /> 置顶
            </span>
          )}
        </div>
        <h3 className={cn('line-clamp-2 font-semibold leading-snug text-foreground group-hover:text-primary', compact ? 'text-[15px]' : 'text-base')}>
          {article.title}
        </h3>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{article.summary}</p>}
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80">{article.source}</span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{relTime(article.published_at)}</span>
        </div>
      </div>
      {article.cover && (
        <img
          src={article.cover}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24"
          onError={(e) => ((e.currentTarget.style.display = 'none'))}
        />
      )}
    </Link>
  );
}

export function SourceLink({ url, name }: { url: string; name: string }) {
  return (
    <a
      href={url}
      onClick={(e) => {
        e.preventDefault();
        handleExternal(url);
      }}
      className="inline-flex items-center gap-1 text-primary hover:underline"
    >
      {name} <ExternalLink className="h-3 w-3" />
    </a>
  );
}
