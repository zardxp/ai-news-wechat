import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export function SiteHeader() {
  const navigate = useNavigate();
  return (
    <header
      className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-3.5 sm:px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-violet-500 text-sm font-bold text-white shadow-sm">
            AI
          </span>
          <span className="text-lg font-semibold tracking-tight">AI资讯</span>
          <span className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary sm:inline">
            每日更新
          </span>
        </Link>
        <button
          type="button"
          aria-label="搜索"
          onClick={() => navigate('/search')}
          className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
