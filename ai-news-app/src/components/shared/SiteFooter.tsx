import { Link } from 'react-router-dom';
import packageInfo from '../../../package.json';

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 py-4 text-xs text-slate-500">
        <span><strong className="text-slate-900">Next AI</strong> · 聚焦全球前沿大模型</span>
        <Link to="/changelog" className="hover:text-[#1d4ed8]">v{packageInfo.version} · 更新日志</Link>
      </div>
    </footer>
  );
}
