import { Link } from 'react-router-dom';
import packageInfo from '../../../package.json';

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-300 py-4 text-xs text-stone-600">
        <span><strong className="text-stone-950">Next AI</strong> · 中文原创科技资讯</span>
        <Link to="/changelog" className="hover:text-[#9c3224]">v{packageInfo.version} · 更新日志</Link>
      </div>
    </footer>
  );
}
