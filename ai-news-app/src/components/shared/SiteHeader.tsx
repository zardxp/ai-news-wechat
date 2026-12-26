import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5 text-xl font-black tracking-tight text-slate-950" aria-label="Next AI 首页">
          <span className="h-3.5 w-3.5 shrink-0 rotate-12 rounded-[2px] bg-[#1d4ed8]" aria-hidden="true" />
          <span className="shrink-0">Next AI</span>
          <span className="hidden rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-bold tracking-normal text-[#1d4ed8] sm:inline-block">
            全球大模型前线
          </span>
        </Link>
        <nav className="flex shrink-0 items-center gap-3 text-sm font-medium text-slate-700 sm:gap-4" aria-label="站点导航">
          <Link to="/stats" className="hover:text-[#1d4ed8]">统计</Link>
          <Link to="/about" className="hover:text-[#1d4ed8]">关于</Link>
          <Link to="/search" aria-label="搜索" className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-[#1d4ed8] sm:h-10 sm:w-10">
            <Search className="h-4 w-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
