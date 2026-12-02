import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { CATEGORY_SLUGS } from '@/lib/data';

const TABS = [{ key: 'all', label: '全部' }, ...Object.entries(CATEGORY_SLUGS).map(([name, slug]) => ({ key: slug, label: name }))];

export function CategoryTabs({ category }: { category: string | null }) {
  const active = category ? CATEGORY_SLUGS[category] : 'all';
  return (
    <nav className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 border-b border-border/60 bg-background/95 backdrop-blur">
      {/* 手机上换行显示，避免横向拖动；窄屏也能一眼看到全部栏目 */}
      <div className="mx-auto flex w-full max-w-3xl flex-wrap gap-1.5 px-3 pb-2 pt-2 sm:flex-nowrap sm:overflow-x-auto sm:[scrollbar-width:none] sm:[&::-webkit-scrollbar]:hidden">
        {TABS.map((t) => {
          const selected = active === t.key;
          return (
            <Link
              key={t.key}
              to={t.key === 'all' ? '/' : `/?cat=${t.key}`}
              replace
              className={cn(
                'shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition sm:px-3.5 sm:text-sm',
                selected
                  ? 'bg-foreground font-medium text-background shadow-sm'
                  : 'bg-muted/70 text-muted-foreground sm:hover:bg-muted sm:hover:text-foreground',
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
