import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { readCombined, updated } from '@/lib/device-sync';
import { DevicePanel } from '@/components/DevicePanel';
import { dayLabel, dayNumber, summarize } from '@/lib/reading.mjs';

function duration(ms: number) {
  if (ms < 60000) return Math.floor(ms / 1000) + ' 秒';
  const minutes = Math.floor(ms / 60000);
  return (minutes >= 60 ? Math.floor(minutes / 60) + ' 小时 ' : '') + minutes % 60 + ' 分钟';
}

export default function StatsPage() {
  const [range, setRange] = useState(7);
  const [offset, select] = useState(0);
  const [now, refresh] = useState<number>(() => Date.now());
  useEffect(() => {
    const update = () => refresh(Date.now());
    const timer = setInterval(update, 30000);
    window.addEventListener('storage', update);
    window.addEventListener(updated, update);
    return () => { clearInterval(timer); window.removeEventListener(updated, update); window.removeEventListener('storage', update); };
  }, []);
  const today = dayNumber(now);
  const log = readCombined();
  const stats = summarize(log || {}, today);
  const values: number[] = stats.series.slice(-range);
  const peak = Math.max(1, ...values);
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <Link to="/" className="text-sm text-slate-600">← 返回日刊</Link>
      <h1 className="mt-6 text-2xl font-bold">阅读统计</h1>
      <section className="my-5 rounded-2xl bg-[#1c2735] p-6 text-slate-100">
        <p className="text-sm text-slate-300">今日阅读</p>
        <p className="my-3 text-4xl font-bold">{duration(values[values.length - 1] || 0)}</p>
        <p>连续阅读 {stats.streak} 天 · 共读过 {stats.titles} 篇</p>
      </section>
      <div className="flex items-center justify-between">
        <h2 className="font-bold">阅读趋势</h2>
        <div>{[7, 30].map(n => <button key={n} aria-pressed={range === n}
          onClick={() => { setRange(n); select(0); }}
          className="rounded-full px-3 py-2 text-sm aria-pressed:bg-slate-800 aria-pressed:text-white">近 {n} 天</button>)}</div>
      </div>
      <p className="mt-4 text-sm">合计 {duration(values.reduce((a,b) => a+b, 0))}</p>
      <div className="mt-4 flex h-36 border-b border-slate-300">
        {values.map((ms, i) => {
          const ago = range - 1 - i;
          const label = dayLabel(today - ago) + ' ' + duration(ms);
          return <button key={ago} title={label} aria-label={label} aria-pressed={offset === ago}
            onClick={() => select(ago)} className="flex flex-1 items-end justify-center aria-pressed:bg-slate-200">
            <span className="w-2/3 max-w-8 rounded-t-sm" style={{height: ms ? Math.max(3, ms / peak * 95) + '%' : '1px',
              background: offset === ago ? '#1d4ed8' : '#748ba9'}} />
          </button>;
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-600"><span>{dayLabel(today-range+1).slice(5)}</span><span>今天</span></div>
      <p aria-live="polite" className="my-4 text-center">{dayLabel(today-offset)} · {duration(values[range-1-offset])}</p>
      <p className="border-t border-slate-300 py-4">累计阅读 {duration(stats.all)} · {stats.days} 天</p>
      <p className="text-sm leading-6 text-slate-600">{!log ? '浏览器存储不可用，无法读取记录。' : !stats.days ? '打开首页简讯或文章就会开始计时。' : ''}
        默认保存在本机，按北京时间统计（涵盖首页简讯与文章正文）。切到后台或静置 3 分钟后暂停，继续浏览即可恢复。</p>
      <DevicePanel />
    </main>
  );
}
