import { ArrowDown, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ChartKind, SectionChart } from '@/lib/data';

type Palette = {
  primary: string;
  soft: string;
  border: string;
  badgeText: string;
};

const PALETTES: Record<string, Palette> = {
  大模型头条: { primary: '#1d4ed8', soft: '#eff6ff', border: '#bfdbfe', badgeText: '#1e40af' },
  Agent实战: { primary: '#ea580c', soft: '#fff7ed', border: '#fed7aa', badgeText: '#c2410c' },
  硬核论文: { primary: '#0f766e', soft: '#f0fdfa', border: '#99f6e4', badgeText: '#115e59' },
  硅谷大咖: { primary: '#7c3aed', soft: '#f5f3ff', border: '#ddd6fe', badgeText: '#6d28d9' },
  算力风向: { primary: '#b45309', soft: '#fffbeb', border: '#fde68a', badgeText: '#92400e' },
};

const DEFAULT_PALETTE: Palette = PALETTES['大模型头条'];

const KIND_LABELS: Record<ChartKind, string> = {
  kpi: '图解 · 核心指标',
  flow: '图解 · 机制链路',
  compare: '图解 · 横向对比',
  bars: '图解 · 刻度对照',
  quadrant: '图解 · 四象限',
  checklist: '图解 · 实操清单',
};

function renderKpi(chart: SectionChart, palette: Palette) {
  const metrics = chart.metrics ?? [];
  const cols = metrics.length === 2 || metrics.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3';
  return (
    <div className={`grid grid-cols-1 gap-3 ${cols}`}>
      {metrics.map((m, idx) => (
        <div
          key={`${m.label}-${idx}`}
          className="rounded-sm border p-3.5"
          style={{ backgroundColor: palette.soft, borderColor: palette.border }}
        >
          <div className="font-mono text-2xl font-black tracking-tight sm:text-[26px]" style={{ color: palette.primary }}>
            {m.value}
          </div>
          <div className="mt-1 text-sm font-bold text-stone-900">{m.label}</div>
          {m.note && <div className="mt-1 text-xs leading-5 text-stone-600">{m.note}</div>}
        </div>
      ))}
    </div>
  );
}

function renderFlow(chart: SectionChart, palette: Palette) {
  const steps = chart.steps ?? [];
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-1.5">
      {steps.map((s, idx) => (
        <div key={`${s.step}-${idx}`} className="flex flex-1 flex-col sm:flex-row sm:items-center">
          <div
            className="flex-1 rounded-sm border bg-stone-50/70 p-3"
            style={{ borderColor: palette.border }}
          >
            <span
              className="inline-block rounded-full px-2 py-0.5 font-mono text-[11px] font-bold text-white"
              style={{ backgroundColor: palette.primary }}
            >
              {s.step}
            </span>
            <div className="mt-1.5 text-sm font-bold leading-snug text-stone-950">{s.title}</div>
            <p className="mt-1 text-xs leading-5 text-stone-600">{s.detail}</p>
          </div>
          {idx < steps.length - 1 && (
            <div className="flex shrink-0 items-center justify-center py-0.5 text-stone-400 sm:px-1 sm:py-0" aria-hidden="true">
              <ArrowDown className="h-4 w-4 sm:hidden" />
              <ArrowRight className="hidden h-4 w-4 sm:block" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function renderCompare(chart: SectionChart, palette: Palette) {
  const left = chart.left;
  const right = chart.right;
  if (!left || !right) return null;
  const sides = [
    { side: left, isRight: false },
    { side: right, isRight: true },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {sides.map(({ side, isRight }, idx) => (
        <div
          key={`${side.title}-${idx}`}
          className="overflow-hidden rounded-sm border"
          style={{ borderColor: isRight ? palette.border : '#d6d3d1' }}
        >
          <div
            className="flex items-center justify-between gap-2 border-b px-3.5 py-2.5"
            style={{
              backgroundColor: isRight ? palette.soft : '#f5f5f4',
              borderColor: isRight ? palette.border : '#e7e5e4',
            }}
          >
            <span className="text-sm font-bold text-stone-950">{side.title}</span>
            {side.badge && (
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: isRight ? palette.primary : '#e7e5e4',
                  color: isRight ? '#ffffff' : '#44403c',
                }}
              >
                {side.badge}
              </span>
            )}
          </div>
          <ul className="space-y-2 bg-white p-3.5 text-xs leading-5 text-stone-700">
            {side.points.map((pt, pIdx) => (
              <li key={pIdx} className="flex items-start gap-2">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: isRight ? palette.primary : '#78716c' }}
                />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function renderBars(chart: SectionChart, palette: Palette) {
  const bars = chart.bars ?? [];
  return (
    <div className="space-y-3">
      {bars.map((bar, idx) => {
        const pct = Math.min(100, Math.max(0, Number.isFinite(bar.value) ? bar.value : 0));
        return (
          <div key={`${bar.label}-${idx}`}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-xs sm:text-sm">
              <span className="font-semibold text-stone-900">{bar.label}</span>
              <span className="shrink-0 font-mono font-bold" style={{ color: palette.primary }}>
                {bar.display}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200/80">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, backgroundColor: palette.primary }}
              />
            </div>
            {bar.note && <div className="mt-1 text-xs leading-5 text-stone-600">{bar.note}</div>}
          </div>
        );
      })}
    </div>
  );
}

function renderQuadrant(chart: SectionChart, palette: Palette) {
  const quadrants = chart.quadrants ?? [];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {quadrants.map((q, idx) => (
        <div
          key={`${q.tag}-${idx}`}
          className="rounded-sm border p-3.5"
          style={{
            backgroundColor: idx === 0 ? palette.soft : '#fafaf9',
            borderColor: idx === 0 ? palette.border : '#e7e5e4',
          }}
        >
          <span
            className="inline-block rounded-sm px-2 py-0.5 text-[11px] font-bold"
            style={{ backgroundColor: palette.soft, color: palette.badgeText, border: `1px solid ${palette.border}` }}
          >
            {q.tag}
          </span>
          <div className="mt-2 text-sm font-bold text-stone-950">{q.title}</div>
          <p className="mt-1 text-xs leading-5 text-stone-600">{q.detail}</p>
        </div>
      ))}
    </div>
  );
}

function renderChecklist(chart: SectionChart, palette: Palette) {
  const items = chart.items ?? [];
  return (
    <ol className="space-y-2.5">
      {items.map((item, idx) => (
        <li
          key={`${item.title}-${idx}`}
          className="flex items-start gap-3 rounded-sm border border-stone-200 bg-stone-50/60 p-3"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: palette.primary }} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold" style={{ color: palette.primary }}>
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="text-sm font-bold text-stone-950">{item.title}</span>
              {item.tag && (
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ backgroundColor: palette.soft, color: palette.badgeText }}
                >
                  {item.tag}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-5 text-stone-600">{item.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function EditorialInfographic({ chart, category }: { chart: SectionChart; category: string }) {
  const palette = PALETTES[category] ?? DEFAULT_PALETTE;
  const label = KIND_LABELS[chart.kind] ?? '图解';

  return (
    <figure className="my-6 overflow-hidden rounded-sm border border-stone-300/90 bg-white shadow-[0_2px_10px_rgba(28,25,23,0.05)]">
      <div className="h-[3px] w-full" style={{ backgroundColor: palette.primary }} />
      <div className="border-b border-stone-200/80 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-sm px-2 py-0.5 text-[11px] font-bold tracking-wide"
            style={{ backgroundColor: palette.soft, color: palette.badgeText }}
          >
            {label}
          </span>
          {chart.subtitle && <span className="text-xs text-stone-500">{chart.subtitle}</span>}
        </div>
        <h3 className="mt-1.5 text-base font-extrabold leading-snug text-stone-950 sm:text-lg">
          {chart.title}
        </h3>
      </div>
      <div className="p-4 sm:p-5">
        {chart.kind === 'kpi' && renderKpi(chart, palette)}
        {chart.kind === 'flow' && renderFlow(chart, palette)}
        {chart.kind === 'compare' && renderCompare(chart, palette)}
        {chart.kind === 'bars' && renderBars(chart, palette)}
        {chart.kind === 'quadrant' && renderQuadrant(chart, palette)}
        {chart.kind === 'checklist' && renderChecklist(chart, palette)}
      </div>
      <figcaption className="border-t border-stone-200 bg-[#faf7f0] px-3.5 py-2 text-center text-xs leading-5 text-stone-600">
        {chart.caption}
      </figcaption>
    </figure>
  );
}
