import { Link } from 'react-router-dom';
import { useFeed } from '@/hooks/use-feed';
import { handleExternal } from '@/lib/open-external';

export function SiteFooter() {
  const { feed } = useFeed();
  return (
    <footer
      className="mx-auto w-full max-w-3xl px-3.5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-7 text-center text-[11px] leading-relaxed text-muted-foreground sm:px-4 sm:pb-10 sm:pt-8 sm:text-xs"
    >
      <div className="mb-3 flex justify-center gap-4">
        <Link to="/about" className="hover:text-foreground">关于我们</Link>
        <Link to="/search" className="hover:text-foreground">搜索</Link>
        <a
          href="https://miaoda.feishu.cn/"
          onClick={(e) => {
            e.preventDefault();
            handleExternal('https://miaoda.feishu.cn/');
          }}
          className="hover:text-foreground"
        >
          由飞书妙搭驱动
        </a>
      </div>
      <p>内容来自公开 RSS 源，仅收录标题与摘要，版权归原作者及来源平台所有。</p>
      {feed && <p className="mt-1">数据更新于 {new Date(feed.generated_at).toLocaleString('zh-CN', { hour12: false })}</p>}
    </footer>
  );
}
