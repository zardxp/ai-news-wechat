import { Outlet } from 'react-router-dom';
import { SiteHeader } from '@/components/shared/SiteHeader';
import { SiteFooter } from '@/components/shared/SiteFooter';
import { useSwipeBack } from '@/hooks/use-swipe-back';

export function Layout() {
  useSwipeBack();
  return (
    <div className="flex min-h-dvh flex-col bg-[#f4f6fa] text-slate-950">
      <SiteHeader />
      <div className="flex flex-1 flex-col"><Outlet /></div>
      <SiteFooter />
    </div>
  );
}
