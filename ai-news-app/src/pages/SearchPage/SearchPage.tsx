import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useFeed } from '@/hooks/use-feed';
import { highlight } from '@/lib/data';
import { CategoryBadge } from '@/components/shared/ArticleCard';
import { CardSkeleton, ErrorBox } from '@/pages/HomePage/HomePage';

const HOT = ['Gemini', '智能体', '机器人', '开源', '算力'];
const RESULT_LIMIT = 60;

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

  const results = useMemo(() => {
    if (!q || !feed) return [];
    const keyword = q.toLowerCase();
    return feed.articles
      .map((article) => {
        const titleMatch = article.title.toLowerCase().includes(keyword);
        const summaryMatch = article.summary.toLowerCase().includes(keyword);
        const bodyMatch = article.sections.some(({ heading, paragraphs }) =>
          [heading, ...paragraphs].some((text) => text.toLowerCase().includes(keyword)));
        return { article, score: Number(titleMatch) * 4 + Number(summaryMatch) * 2 + Number(bodyMatch) };
      })
      .filter((result) => result.score > 0)
      .sort((a, b) => b.score - a.score);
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
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="搜索文章"
            placeholder="搜索标题和正文"
            className="h-11 w-full rounded-full border border-border bg-card pl-9 pr-9 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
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
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button type="submit" className="h-11 rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:bg-primary">
          搜索
        </button>
      </form>

      {!q && (
        <div className="mt-6">
          <div className="text-xs font-medium text-muted-foreground">热门搜索</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {HOT.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setParams({ q: k })}
                className="rounded-full bg-muted px-3 py-1.5 text-sm text-foreground/80 hover:bg-primary/10 hover:text-primary"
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
          <div className="mt-5 text-xs text-muted-foreground">
            「{q}」共 {results.length} 条结果
            {results.length > RESULT_LIMIT && `，显示前 ${RESULT_LIMIT} 条`}
          </div>
          <section className="mt-3 flex flex-col gap-3">
            {results.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                没有找到相关内容，换个关键词试试。
              </div>
            )}
            {results.slice(0, RESULT_LIMIT).map(({ article: a }) => (
              <Link key={a.id} to={`/a/${a.id}`} className="block rounded-2xl border border-border/70 bg-card p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                <div className="mb-1.5 flex items-center gap-2">
                  <CategoryBadge name={a.category} />
                </div>
                <Hit text={a.title} q={q} className="font-semibold leading-snug" />
                <Hit text={[a.summary, ...a.sections.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs])].find((text) => text.toLowerCase().includes(q.toLowerCase())) ?? a.summary} q={q} className="mt-1 text-sm leading-relaxed text-muted-foreground" />
              </Link>
            ))}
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
      <mark className="rounded bg-primary/15 px-0.5 text-primary">{h.hit}</mark>
      {h.after}
    </p>
  );
}
