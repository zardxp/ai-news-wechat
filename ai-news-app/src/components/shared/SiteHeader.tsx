import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-300 bg-[#f8f6ef]/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:h-16 sm:px-6">
        <Link to="/" className="flex items-center gap-3 text-xl font-black tracking-tight" aria-label="Next AI 首页">
          <span className="h-3 w-3 rotate-12 bg-[#b83b2b]" aria-hidden="true" />
          Next AI
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium" aria-label="站点导航">
          <Link to="/about" className="hover:text-[#9c3224]">关于</Link>
          <Link to="/search" aria-label="搜索" className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 hover:bg-white">
            <Search className="h-4 w-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
