import { Link } from 'react-router-dom';
import { CATEGORIES } from '@/lib/data';
import { cn } from '@/lib/utils';

const tabs = [{ slug: '', name: '全部' }, ...CATEGORIES];

export function CategoryTabs({ category }: { category: string | null }) {
  return (
    <nav className="flex flex-wrap gap-2 border-y border-stone-300 py-3" aria-label="文章栏目">
      {tabs.map(({ slug, name }) => {
        const selected = (category ?? '全部') === name;
        return (
          <Link
            key={name}
            to={slug ? `/?cat=${slug}` : '/'}
            aria-current={selected ? 'page' : undefined}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium transition sm:px-4',
              selected ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-white hover:text-stone-950',
            )}
          >
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
