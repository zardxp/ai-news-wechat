import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Share2, ZoomIn } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { coverUrl, dataUrl, formatDate, readingMinutes, sectionCharts, sectionImages } from '@/lib/data';
import { copyText, showToast } from '@/lib/clipboard';
import { ArticleCard, CategoryBadge } from '@/components/shared/ArticleCard';
import { EditorialInfographic } from '@/components/shared/EditorialInfographic';
import { ImageLightbox, type LightboxImage } from '@/components/shared/ImageLightbox';
import { FeishuArticleSelection } from '@/components/shared/FeishuArticleSelection';
import { CardSkeleton, ErrorBox } from '@/pages/HomePage/HomePage';

export default function ArticlePage() {
  const { id } = useParams();
  const readingContent = useRef<HTMLDivElement>(null);
  const { feed, error, loading } = useFeed();
  const article = feed?.articles.find((item) => item.id === id);
  const related = feed?.articles.filter((item) => item.id !== id && item.category === article?.category).slice(0, 3) ?? [];
  const [lightbox, setLightbox] = useState<{ articleId: string; index: number } | null>(null);
  const lightboxIndex = lightbox && lightbox.articleId === id ? lightbox.index : null;
  const openLightbox = (idx: number) => {
    if (id) setLightbox({ articleId: id, index: idx });
  };

  const gallery = useMemo<LightboxImage[]>(() => {
    if (!article) return [];
    const list: LightboxImage[] = [
      {
        src: coverUrl(article),
        caption: article.cover_caption ?? '文章配图 · AI 概念插图',
        alt: article.cover_caption ?? article.title,
      },
    ];
    for (const section of article.sections) {
      const imgs = sectionImages(section);
      const lastP = Math.max(0, section.paragraphs.length - 1);
      const ordered = [...imgs].sort((a, b) => (a.after_paragraph ?? lastP) - (b.after_paragraph ?? lastP));
      for (const img of ordered) {
        list.push({
          src: dataUrl(img.src),
          caption: img.caption,
          alt: img.alt ?? img.caption,
        });
      }
    }
    return list;
  }, [article]);

  const galleryIndexBySrc = useMemo(() => {
    const map = new Map<string, number>();
    gallery.forEach((item, idx) => {
      if (!map.has(item.src)) map.set(item.src, idx);
    });
    return map;
  }, [gallery]);

  const totalCharts = useMemo(() => {
    if (!article) return 0;
    return article.sections.reduce((sum, sec) => sum + sectionCharts(sec).length, 0);
  }, [article]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!article) return;
    const previousTitle = document.title;
    document.title = `${article.title} · Next AI`;
    return () => { document.title = previousTitle; };
  }, [article, id]);

  async function share() {
    if (!article) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, url: window.location.href });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    showToast(await copyText(window.location.href) ? '站内文章链接已复制' : '请从地址栏复制文章链接');
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-5 pt-4 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium hover:text-[#9c3224]"><ArrowLeft className="h-4 w-4" /> 资讯首页</Link>
        {article && <div className="flex flex-wrap items-center gap-2">
          <FeishuArticleSelection key={article.id} title={article.title} content={readingContent} />
          <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full border border-stone-300 px-3 py-1.5 text-sm hover:bg-white"><Share2 className="h-4 w-4" /> 分享</button>
        </div>}
      </div>
      {loading && <CardSkeleton />}
      {error && <ErrorBox message={error} />}
      {!loading && !error && !article && <p className="border-y border-stone-300 py-8 text-stone-700">这篇文章已下架或不存在。</p>}
      {article && (
        <article>
          <header className="border-t border-stone-300 pt-5 sm:pt-7">
            <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
              <CategoryBadge name={article.category} />
              <span>·</span>
              <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
              {article.updated_at && (
                <span>· 更新于 <time dateTime={article.updated_at}>{formatDate(article.updated_at)}</time></span>
              )}
              <span>· {readingMinutes(article)} 分钟</span>
            </div>
            <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-5xl">{article.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-stone-700 sm:text-xl">{article.summary}</p>
          </header>
          <figure className="mt-6">
            <button
              type="button"
              onClick={() => openLightbox(0)}
              aria-label="点击放大查看封面图"
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-sm text-left focus:outline-none focus:ring-2 focus:ring-[#b83b2b]/50"
            >
              <img
                src={coverUrl(article)}
                alt={article.cover_caption ?? article.title}
                className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.015]"
              />
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs transition group-hover:bg-black/80">
                <ZoomIn className="h-3.5 w-3.5" /> 放大查看
              </span>
            </button>
            <figcaption className="mt-1.5 flex items-center justify-between gap-2 text-xs text-stone-600">
              <span>
                {gallery.length > 1
                  ? `全篇共 ${gallery.length} 张配图 · 点击任意图片可放大浏览`
                  : totalCharts > 0
                    ? `封面可点击放大 · 文内含 ${totalCharts} 组原生图解`
                    : '点击封面可放大查看'}
              </span>
              <span className="text-right">{article.cover_caption ?? '文章配图 · AI 概念插图'}</span>
            </figcaption>
          </figure>
          <div ref={readingContent} className="mt-8 space-y-9">
            {article.sections.map((section, index) => {
              const { heading, paragraphs, callout } = section;
              const imgs = sectionImages(section);
              const charts = sectionCharts(section);
              const lastP = Math.max(0, paragraphs.length - 1);
              return (
                <section key={heading}>
                  <div className="mb-3 flex items-baseline gap-2.5 border-b border-stone-200/90 pb-2">
                    <span className="font-mono text-xs font-bold tracking-wider text-[#b83b2b]">{String(index + 1).padStart(2, '0')}</span>
                    <h2 className="text-xl font-extrabold leading-snug text-stone-950 sm:text-2xl">{heading}</h2>
                  </div>
                  {callout && (
                    <blockquote className="mb-4 rounded-r-sm border-l-[3px] border-[#b83b2b] bg-[#f4efe4] px-4 py-3 text-[15px] font-medium leading-7 text-stone-800">
                      {callout}
                    </blockquote>
                  )}
                  {paragraphs.map((paragraph, pIndex) => {
                    const matched = imgs.filter((img) => {
                      const slot = img.after_paragraph ?? lastP;
                      return Math.min(Math.max(0, slot), lastP) === pIndex;
                    });
                    const matchedCharts = charts.filter((chart) => {
                      const slot = chart.after_paragraph ?? lastP;
                      return Math.min(Math.max(0, slot), lastP) === pIndex;
                    });
                    return (
                      <div key={`${heading}-${pIndex}`}>
                        <p className="mb-4 text-[17px] leading-[1.9] text-stone-800">{paragraph}</p>
                        {matched.map((img) => {
                          const resolvedSrc = dataUrl(img.src);
                          const gIdx = galleryIndexBySrc.get(resolvedSrc) ?? 0;
                          return (
                            <figure key={img.src} className="my-6 overflow-hidden rounded-sm border border-stone-300/90 bg-white shadow-[0_2px_10px_rgba(28,25,23,0.05)]">
                              <button
                                type="button"
                                onClick={() => openLightbox(gIdx)}
                                aria-label={`放大查看：${img.caption}`}
                                className="group relative block w-full cursor-zoom-in overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-[#b83b2b]/50"
                              >
                                <img
                                  src={resolvedSrc}
                                  alt={img.alt ?? img.caption}
                                  loading="lazy"
                                  className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.01]"
                                />
                                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-stone-900/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs transition group-hover:bg-stone-900/90">
                                  <ZoomIn className="h-3.5 w-3.5" /> 点击放大
                                </span>
                              </button>
                              <figcaption className="border-t border-stone-200 bg-[#faf7f0] px-3.5 py-2 text-center text-xs leading-5 text-stone-600">
                                {img.caption}
                              </figcaption>
                            </figure>
                          );
                        })}
                        {matchedCharts.map((chart, cIdx) => (
                          <EditorialInfographic
                            key={`${heading}-chart-${pIndex}-${cIdx}`}
                            chart={chart}
                            category={article.category}
                          />
                        ))}
                      </div>
                    );
                  })}
                  {index === (article.sections.length >= 4 ? 1 : 0) && (
                    <figure className="mt-6 rounded-sm border border-stone-300 bg-[#efebe0] p-4 sm:p-5">
                      <figcaption className="text-sm font-bold text-stone-950">{article.figure.title}</figcaption>
                      <dl className="mt-3 grid gap-2.5 sm:grid-cols-3">
                        {article.figure.items.map(({ label, text }) => (
                          <div key={label} className="border-l-2 border-[#b83b2b] bg-white/80 px-3 py-2.5">
                            <dt className="font-bold text-stone-950">{label}</dt>
                            <dd className="mt-1 text-sm leading-6 text-stone-700">{text}</dd>
                          </div>
                        ))}
                      </dl>
                    </figure>
                  )}
                </section>
              );
            })}
          </div>
          <div className="my-8 border-t border-stone-300 pt-4 text-sm text-stone-600">
            <strong className="font-semibold text-stone-950">事实核验</strong>
            <ul className="mt-1 space-y-0.5">{article.sources.map((source) => <li key={source}>{source}</li>)}</ul>
          </div>
          {related.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 text-lg font-bold">同栏文章</h2>
              <div className="grid gap-4">{related.map((item) => <ArticleCard key={item.id} article={item} compact />)}</div>
            </section>
          )}
        </article>
      )}
      {lightboxIndex !== null && gallery.length > 0 && (
        <ImageLightbox
          images={gallery}
          index={lightboxIndex}
          onClose={() => setLightbox(null)}
          onIndexChange={openLightbox}
        />
      )}
    </main>
  );
}
