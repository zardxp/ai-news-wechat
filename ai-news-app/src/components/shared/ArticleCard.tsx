import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Article, coverUrl, readingMinutes } from '@/lib/data';
import { cn } from '@/lib/utils';

export function CategoryBadge({ name }: { name: string }) {
  return <span className="font-semibold text-[#a33526]">{name}</span>;
}

export function ArticleCard({ article, compact = false }: { article: Article; compact?: boolean }) {
  return (
    <Link
      to={`/a/${article.id}`}
      className={cn('group grid min-w-0 gap-3 border-b border-stone-300 pb-4 sm:gap-4',
        compact ? 'grid-cols-[1fr_4rem]' : 'grid-cols-[1fr_5.5rem] sm:grid-cols-[1fr_7rem]')}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <CategoryBadge name={article.category} />
          <span>· {readingMinutes(article)} 分钟</span>
        </div>
        <h3 className={cn('mt-1.5 font-bold leading-snug text-stone-950 group-hover:text-[#9c3224]', compact ? 'text-base' : 'text-lg')}>
          {article.title}
          <ArrowUpRight className="ml-1 inline h-3.5 w-3.5 align-baseline text-stone-500" aria-hidden="true" />
        </h3>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">{article.summary}</p>}
      </div>
      <img src={coverUrl(article)} alt={article.cover_caption ?? article.title} loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" />
    </Link>
  );
}
