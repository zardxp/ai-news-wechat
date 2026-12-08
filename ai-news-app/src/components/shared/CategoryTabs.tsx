import { Link } from 'react-router-dom';
import { CATEGORIES } from '@/lib/data';
import { cn } from '@/lib/utils';

const tabs = [
  { slug: '', name: '全部', color: '#0f172a' },
  ...CATEGORIES.map(({ slug, name, color }) => ({ slug, name, color })),
];

export function CategoryTabs({ category, date, lab }: { category: string | null; date: string; lab?: string }) {
  return (
    <nav className="flex flex-wrap gap-2 border-y border-slate-200 py-3" aria-label="文章栏目">
      {tabs.map(({ slug, name, color }) => {
        const selected = (category ?? '全部') === name;
        const params = new URLSearchParams();
        if (slug) params.set('cat', slug);
        if (date) params.set('date', date);
        if (lab) params.set('lab', lab);
        return (
          <Link
            key={name}
            to={params.size ? `/?${params}` : '/'}
            aria-current={selected ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition sm:px-4',
              selected
                ? 'bg-slate-950 text-white shadow-xs'
                : 'border border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950',
            )}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: selected ? '#60a5fa' : color }}
              aria-hidden="true"
            />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
