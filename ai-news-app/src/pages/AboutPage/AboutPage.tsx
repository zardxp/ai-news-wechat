import { ExternalLink, Mail } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { handleExternal, webUrl } from '@/lib/open-external';

export default function AboutPage() {
  const { feed } = useFeed();
  const sources = feed?.sources.filter((source) => webUrl(source.url)) ?? [];
  return (
    <main className="mx-auto w-full max-w-3xl px-3.5 pb-6 pt-3 sm:px-4 sm:pt-4">
      <h1 className="text-xl font-bold tracking-tight sm:text-2xl">关于 AI资讯</h1>
      <p className="mt-3 text-[15px] leading-7 text-foreground/90">
        AI资讯是一个自动聚合的 AI 行业资讯站，每天从国内外主流科技媒体、官方博客和论文预印本中抓取最新内容，
        自动过滤、分类和去重后呈现，帮你用最少时间掌握 AI 领域动态。
      </p>

      <section className="mt-8">
        <h2 className="text-base font-semibold">四个栏目</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {[
            ['大模型·产品动态', 'OpenAI、Anthropic、百度、阿里、字节等模型与产品发布、功能更新'],
            ['AI工具教程与测评', 'ChatGPT、即梦、剪映等工具的用法、横评与上手体验'],
            ['开源项目与论文', 'GitHub 热门项目、Hugging Face 动态、arXiv 论文速递'],
            ['行业融资与政策', '融资收购、监管政策、算力与产业落地'],
          ].map(([t, d]) => (
            <li key={t} className="rounded-2xl border border-border/70 bg-card p-4">
              <div className="font-semibold">{t}</div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-base font-semibold">内容来源</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          以下来源按各自 RSS 地址自动抓取，每条资讯只收录标题与摘要，全文请点击「阅读原文」跳转到来源页面。
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {sources.map((s) => (
            <li key={s.url} className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-4 py-2.5 text-sm">
              <span className="font-medium">{s.name}</span>
              <a
                href={s.url}
                onClick={(e) => {
                  e.preventDefault();
                  handleExternal(s.url);
                }}
                className="text-muted-foreground hover:text-primary"
                aria-label={s.name}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-base font-semibold">版权说明</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          本站内容来源于公开 RSS 订阅，版权归原作者及来源平台所有。如有侵权或希望移除某个来源，请联系我们，我们会在 24 小时内处理。
        </p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-xs text-muted-foreground">
          <Mail className="h-3.5 w-3.5" /> 内容管理：飞书多维表格「AI资讯·内容库」（管理员）
        </div>
      </section>

      {feed && (
        <p className="mt-8 text-xs text-muted-foreground">
          最近更新：{new Date(feed.generated_at).toLocaleString('zh-CN', { hour12: false })} · 当前收录 {feed.articles.length} 条
        </p>
      )}
    </main>
  );
}
