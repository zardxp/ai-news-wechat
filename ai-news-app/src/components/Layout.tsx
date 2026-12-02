import { Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from '@/components/shared/SiteHeader';
import { SiteFooter } from '@/components/shared/SiteFooter';
import { useSwipeBack } from '@/hooks/use-swipe-back';

export const Layout = () => {
  // PWA（standalone）没有浏览器自带的左缘右滑返回，这里在页面内补齐
  useSwipeBack();
  const { pathname } = useLocation();
  // 原文阅读页是整屏 iframe，自带返回栏，不再叠加站点头部/底部
  const isReader = pathname.startsWith('/read/');
  // PWA：妙搭会把所有静态文件 302 到跨域 CDN，Service Worker 无法同源注册；
  // 安装能力改为依赖 index.html 内联的 data: 清单（与妙搭上可安装的应用一致）
  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      {!isReader && <SiteHeader />}
      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>
      {!isReader && <SiteFooter />}
    </div>
  );
};
