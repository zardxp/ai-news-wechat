import { useState } from 'react';
import { ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { extractArticleLabs, type Brief } from '@/lib/data';
import { renderInlineMarkdown } from '@/lib/rich-text';
import { CategoryBadge } from '@/components/shared/ArticleCard';

const DEFAULT_VISIBLE = 8;

const briefTimeFormat = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function formatBriefTime(stamp: string): string {
  const parts = briefTimeFormat.formatToParts(new Date(stamp));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('month')}月${get('day')}日 ${get('hour')}:${get('minute')}`;
}

export function BriefsSection({
  briefs,
  category,
  labLabel,
}: {
  briefs: Brief[];
  category: string | null;
  labLabel?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  if (briefs.length === 0) return null;

  const shown = expanded ? briefs : briefs.slice(0, DEFAULT_VISIBLE);
  const canToggle = briefs.length > DEFAULT_VISIBLE;
  const headingSuffix = category ? `${category}` : labLabel ? `${labLabel}` : '';

  return (
    <section
      aria-label="AI 简讯速递"
      className="mt-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1d4ed8] text-white">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-950">
            {headingSuffix ? `${headingSuffix} · AI 简讯速递` : 'AI 简讯速递'}
          </h2>
          <span className="rounded-full bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
            {briefs.length} 条
          </span>
        </div>
        {canToggle && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-[#1d4ed8]"
          >
            {expanded ? (
              <>
                收起简讯 <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                展开全部 {briefs.length} 条简讯 <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {shown.map((brief) => {
          const labs = extractArticleLabs(brief).slice(0, 2);
          return (
            <article
              key={brief.id}
              className="flex min-w-0 flex-col rounded-lg border border-slate-200/90 bg-white p-3.5 shadow-xs transition hover:border-blue-300/80"
            >
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <CategoryBadge name={brief.category} />
                {brief.highlight && (
                  <span className="rounded-sm bg-orange-50 px-1.5 py-0.5 text-[11px] font-bold text-[#c2410c]">
                    {brief.highlight}
                  </span>
                )}
                <time
                  dateTime={brief.published_at}
                  className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-slate-400"
                >
                  {formatBriefTime(brief.published_at)}
                </time>
              </div>
              <h3 className="mt-2 text-[15px] font-extrabold leading-snug text-slate-950">
                {brief.title}
              </h3>
              <p className="mt-1.5 flex-1 text-sm leading-6 text-slate-600">
                {renderInlineMarkdown(brief.summary)}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                <div className="flex flex-wrap items-center gap-1.5">
                  {labs.map((lab) => (
                    <span
                      key={lab.slug}
                      className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-600"
                    >
                      #{lab.shortLabel}
                    </span>
                  ))}
                </div>
                <span className="truncate font-medium text-slate-500">
                  来源：{brief.sources.join(' / ')}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {canToggle && (
        <div className="mt-3.5 text-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-[#1d4ed8] transition hover:bg-blue-50"
          >
            {expanded ? (
              <>
                收起简讯 <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                展开全部 {briefs.length} 条简讯 <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
