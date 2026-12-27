import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { highlight, type Article, type Brief } from '@/lib/data';
import { CategoryBadge } from '@/components/shared/ArticleCard';
import { CardSkeleton, ErrorBox } from '@/pages/HomePage/HomePage';

const HOT = ['OpenAI', 'Claude', 'Gemini', 'Grok', 'Agent', 'DeepSeek'];
const RESULT_LIMIT = 60;

type SearchItem =
  | { kind: 'article'; item: Article; score: number }
  | { kind: 'brief'; item: Brief; score: number };

export default function SearchPage() {
  const { feed, error, loading } = useFeed();
  const [params, setParams] = useSearchParams();
  const q = params.get('q')?.trim() ?? '';
  const [input, setInput] = useState(q);
  const [lastQ, setLastQ] = useState(q);
  const inputRef = useRef<HTMLInputElement>(null);

  if (lastQ !== q) {
    setLastQ(q);
    setInput(q);
  }

  useEffect(() => {
    inputRef.current?.focus();
  }, [q]);

  const results = useMemo<SearchItem[]>(() => {
    if (!q || !feed) return [];
    const keyword = q.toLowerCase();
    const articleHits: SearchItem[] = feed.articles
      .map((article) => {
        const titleMatch = article.title.toLowerCase().includes(keyword);
        const tagMatch = Array.isArray(article.tags) && article.tags.some((t) => t.toLowerCase().includes(keyword));
        const summaryMatch = article.summary.toLowerCase().includes(keyword);
        const bodyMatch = article.sections.some(({ heading, paragraphs }) =>
          [heading, ...paragraphs].some((text) => text.toLowerCase().includes(keyword)));
        return {
          kind: 'article' as const,
          item: article,
          score: Number(titleMatch) * 4 + Number(tagMatch) * 3 + Number(summaryMatch) * 2 + Number(bodyMatch),
        };
      })
      .filter((result) => result.score > 0);

    const briefHits: SearchItem[] = (feed.briefs ?? [])
      .map((brief) => {
        const titleMatch = brief.title.toLowerCase().includes(keyword);
        const tagMatch = Array.isArray(brief.tags) && brief.tags.some((t) => t.toLowerCase().includes(keyword));
        const summaryMatch = brief.summary.toLowerCase().includes(keyword);
        const highlightMatch = Boolean(brief.highlight && brief.highlight.toLowerCase().includes(keyword));
        return {
          kind: 'brief' as const,
          item: brief,
          score: Number(titleMatch) * 4 + Number(tagMatch) * 3 + Number(summaryMatch) * 2 + Number(highlightMatch),
        };
      })
      .filter((result) => result.score > 0);

    return [...articleHits, ...briefHits].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return Date.parse(b.item.published_at) - Date.parse(a.item.published_at);
    });
  }, [feed, q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = input.trim();
    setParams(next ? { q: next } : {});
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-3.5 pb-6 pt-3 sm:px-4 sm:pt-4">
      <form onSubmit={submit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="搜索文章"
            placeholder="搜索模型、大厂、标签或正文"
            className="h-11 w-full rounded-full border border-slate-300 bg-white pl-9 pr-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-2 focus:ring-blue-500/20"
          />
          {input && (
            <button
              type="button"
              aria-label="清空"
              onClick={() => {
                setInput('');
                setParams({});
                inputRef.current?.focus();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button type="submit" className="h-11 rounded-full bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8]">
          搜索
        </button>
      </form>

      {!q && (
        <div className="mt-6">
          <div className="text-xs font-bold text-slate-500">热门大模型检索</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {HOT.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setParams({ q: k })}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#1d4ed8]"
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && <div className="mt-6 space-y-3">{Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}</div>}
      {error && <div className="mt-6"><ErrorBox message={error} /></div>}

      {q && !loading && !error && (
        <>
          <div className="mt-5 text-xs text-slate-500">
            「{q}」共 {results.length} 条结果
            {results.length > RESULT_LIMIT && `，显示前 ${RESULT_LIMIT} 条`}
          </div>
          <section className="mt-3 flex flex-col gap-3">
            {results.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                没有找到相关内容，换个模型或关键词试试。
              </div>
            )}
            {results.slice(0, RESULT_LIMIT).map((result) => {
              if (result.kind === 'brief') {
                const b = result.item;
                return (
                  <article key={b.id} className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-[#1d4ed8] px-1.5 py-0.5 text-[11px] font-bold text-white">
                        简讯
                      </span>
                      <CategoryBadge name={b.category} />
                      {b.highlight && (
                        <span className="rounded-sm bg-orange-50 px-1.5 py-0.5 text-[11px] font-bold text-[#c2410c]">
                          {b.highlight}
                        </span>
                      )}
                    </div>
                    <Hit text={b.title} q={q} className="font-bold leading-snug text-slate-950" />
                    <Hit text={b.summary} q={q} className="mt-1 text-sm leading-relaxed text-slate-600" />
                    <p className="mt-2 text-xs text-slate-500">来源：{b.sources.join(' / ')}</p>
                  </article>
                );
              }
              const a = result.item;
              return (
                <Link key={a.id} to={`/a/${a.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
                  <div className="mb-1.5 flex items-center gap-2">
                    <CategoryBadge name={a.category} />
                  </div>
                  <Hit text={a.title} q={q} className="font-bold leading-snug text-slate-950" />
                  <Hit
                    text={[a.summary, ...a.sections.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs])].find((text) => text.toLowerCase().includes(q.toLowerCase())) ?? a.summary}
                    q={q}
                    className="mt-1 text-sm leading-relaxed text-slate-600"
                  />
                </Link>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
}

function Hit({ text, q, className }: { text: string; q: string; className?: string }) {
  const h = highlight(text, q);
  if (typeof h === 'string') return <p className={`line-clamp-2 ${className ?? ''}`}>{h}</p>;
  return (
    <p className={`line-clamp-2 ${className ?? ''}`}>
      {h.before.length > 24 && '…'}
      {h.before.slice(-24)}
      <mark className="rounded bg-blue-100 px-0.5 text-[#1e40af]">{h.hit}</mark>
      {h.after}
    </p>
  );
}
