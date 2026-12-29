import { publicationHour } from '@/lib/estimate.mjs';
import { useReading } from '@/hooks/use-reading';
import { isNight, nightEdition } from '@/lib/reading.mjs';
import './quiet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Share2, Sparkles, ZoomIn } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import {
  coverUrl,
  dataUrl,
  extractArticleLabs,
  formatDate,
  getCategoryMeta,
  sectionCharts,
  sectionImages,
} from '@/lib/data';
import { renderInlineMarkdown } from '@/lib/rich-text';
import { copyText, showToast } from '@/lib/clipboard';
import { ArticleCard, ArticleTime, CategoryBadge } from '@/components/shared/ArticleCard';
import { EditorialInfographic } from '@/components/shared/EditorialInfographic';
import { ImageLightbox, type LightboxImage } from '@/components/shared/ImageLightbox';
import { FeishuArticleSelection } from '@/components/shared/FeishuArticleSelection';
import { CardSkeleton, ErrorBox } from '@/pages/HomePage/HomePage';

export default function ArticlePage() {
  const { id } = useParams();
  const readingContent = useRef<HTMLDivElement>(null);
  const { feed, error, loading } = useFeed();
  const article = feed?.articles.find((item) => item.id === id);
  const readingId = article?.id ?? (id && /^\d{8}-[a-z0-9-]{1,200}$/.test(id) ? id : undefined);
  useReading(readingId);
  const morning = !!article && publicationHour(article.published_at) === '04';
  const night = !!article && nightEdition(article.published_at);
  const [mode, setMode] = useState<{ id: string; enabled: boolean } | null>(null);
  const [openedAt] = useState(() => Date.now());
  const quiet = mode && mode.id === id ? mode.enabled : night && isNight(openedAt);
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
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    showToast(await copyText(window.location.href) ? '站内文章链接已复制' : '请从地址栏复制文章链接');
  }

  const meta = article ? getCategoryMeta(article.category) : null;
  const labs = article ? extractArticleLabs(article) : [];

  return (
    <main data-quiet={quiet || undefined} className="mx-auto w-full max-w-3xl px-4 pb-6 pt-4 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-[#1d4ed8]">
          <ArrowLeft className="h-4 w-4" /> 资讯首页
        </Link>
        {article && (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" aria-pressed={quiet}
              onClick={() => setMode({ id: article.id, enabled: !quiet })}
              className="rounded-full border border-slate-300 px-3 py-1.5 text-sm">
              {quiet ? '日间模式' : '夜间模式'}
            </button>
            <FeishuArticleSelection key={article.id} title={article.title} content={readingContent} />
            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-[#1d4ed8]"
            >
              <Share2 className="h-4 w-4" /> 分享
            </button>
          </div>
        )}
      </div>

      {loading && <CardSkeleton />}
      {error && <ErrorBox message={error} />}
      {!loading && !error && !article && (
        <p className="border-y border-slate-200 py-8 text-slate-600">这篇文章已下架或不存在。</p>
      )}

      {article && meta && (
        <article>
          <header className="border-t border-slate-200 pt-5 sm:pt-7">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
              <CategoryBadge name={article.category} />
              {article.is_top && (
                <span className="rounded-sm bg-orange-50 px-1.5 py-0.5 text-[11px] font-bold text-[#ea580c]">
                  {night ? '睡前轻读' : morning ? '早报头条' : '本期重磅'}
                </span>
              )}
              {article.updated_at && (
                <time dateTime={article.published_at}>{formatDate(article.published_at)} 首发</time>
              )}
              <ArticleTime article={article} />
            </div>

            <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-[42px]">
              {article.title}
            </h1>

            {labs.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {labs.map((lab) => (
                  <Link
                    key={lab.slug}
                    to={`/?lab=${lab.slug}`}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-[#1d4ed8]"
                  >
                    #{lab.shortLabel}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-5 rounded-r-lg border-l-4 border-[#1d4ed8] bg-[#eef4ff] px-4 py-3.5">
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#1e40af]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {night ? '今晚读点什么' : morning ? '先看结论' : '核心导读'}
              </div>
              <p className="text-[15px] font-medium leading-7 text-slate-800 sm:text-base">
                {renderInlineMarkdown(article.summary)}
              </p>
            </div>
          </header>

          <figure className="mt-6 reader-cover">
            <button
              type="button"
              onClick={() => openLightbox(0)}
              aria-label="点击放大查看封面图"
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg border border-slate-200 text-left focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/50"
            >
              <img
                src={coverUrl(article)}
                alt={article.cover_caption ?? article.title}
                className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.015]"
              />
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/65 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs transition group-hover:bg-slate-950/85">
                <ZoomIn className="h-3.5 w-3.5" /> 放大查看
              </span>
            </button>
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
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
                  <div className="mb-3.5 flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
                    <span
                      className="inline-flex h-6 min-w-7 items-center justify-center rounded px-1.5 font-mono text-xs font-bold text-white"
                      style={{ backgroundColor: meta.color }}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="text-xl font-extrabold leading-snug text-slate-950 sm:text-2xl">{heading}</h2>
                  </div>

                  {callout && (
                    <blockquote
                      className="mb-4 rounded-r-md border-l-[3px] px-4 py-3 text-[15px] font-semibold leading-7 text-slate-800"
                      style={{
                        borderColor: meta.color,
                        backgroundColor: meta.softBg,
                      }}
                    >
                      <span className="mr-2 font-mono text-xs font-bold uppercase tracking-wider" style={{ color: meta.badgeText }}>
                        划重点
                      </span>
                      {renderInlineMarkdown(callout)}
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
                        <p className="reader-paragraph mb-4 text-[17px] leading-[1.85] text-slate-800">
                          {renderInlineMarkdown(paragraph)}
                        </p>
                        {matched.map((img) => {
                          const resolvedSrc = dataUrl(img.src);
                          const gIdx = galleryIndexBySrc.get(resolvedSrc) ?? 0;
                          return (
                            <figure key={img.src} className="my-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
                              <button
                                type="button"
                                onClick={() => openLightbox(gIdx)}
                                aria-label={`放大查看：${img.caption}`}
                                className="group relative block w-full cursor-zoom-in overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/50"
                              >
                                <img
                                  src={resolvedSrc}
                                  alt={img.alt ?? img.caption}
                                  loading="lazy"
                                  className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.01]"
                                />
                                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs transition group-hover:bg-slate-900/95">
                                  <ZoomIn className="h-3.5 w-3.5" /> 点击放大
                                </span>
                              </button>
                              <figcaption className="border-t border-slate-200 bg-slate-50 px-3.5 py-2 text-center text-xs leading-5 text-slate-600">
                                {img.caption}
                              </figcaption>
                            </figure>
                          );
                        })}
                        {matchedCharts.map((chart, cIdx) => {
                          const key = heading + '-' + pIndex + '-' + cIdx;
                          const graphic = <EditorialInfographic key={key} chart={chart} category={article.category} />;
                          return quiet ? (
                            <details key={key} className="my-4">
                              <summary className="cursor-pointer text-sm">图解 · {chart.title}</summary>
                              {graphic}
                            </details>
                          ) : graphic;
                        })}
                      </div>
                    );
                  })}

                  {!quiet && index === (article.sections.length >= 4 ? 1 : 0) && (
                    <figure className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
                      <figcaption className="flex items-center justify-between bg-slate-950 px-4 py-2.5 text-sm font-bold text-white">
                        <span>{article.figure.title}</span>
                        <span className="font-mono text-[11px] font-medium text-blue-300">KEY TAKEAWAYS</span>
                      </figcaption>
                      <dl className="grid gap-3 p-4 sm:grid-cols-3">
                        {article.figure.items.map(({ label, text }) => (
                          <div key={label} className="rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2.5">
                            <dt className="text-xs font-extrabold uppercase tracking-wide" style={{ color: meta.badgeText }}>
                              {label}
                            </dt>
                            <dd className="mt-1 text-sm leading-6 text-slate-700">{text}</dd>
                          </div>
                        ))}
                      </dl>
                    </figure>
                  )}
                </section>
              );
            })}
          </div>

          <div className="my-8 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
            <strong className="font-bold text-slate-950">信源与事实核验</strong>
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
              {article.sources.map((source) => (
                <li key={source} className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1d4ed8]" aria-hidden="true" />
                  {source}
                </li>
              ))}
            </ul>
          </div>

          {(night || quiet) && <p className="py-7 text-center text-slate-500">这篇读完了。{quiet ? '晚安。' : ''}</p>}
          {!night && !quiet && related.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 text-lg font-extrabold text-slate-950">同栏推荐</h2>
              <div className="grid gap-3">
                {related.map((item) => <ArticleCard key={item.id} article={item} compact />)}
              </div>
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
