const DAY = 86400000;
const OFFSET = 8 * 3600000;
export const dayNumber = ms => Math.floor((ms + OFFSET) / DAY);
export const dayLabel = day => new Date(day * DAY).toISOString().slice(0, 10);
export const nightEdition = stamp => new Date(Date.parse(stamp) + OFFSET).getUTCHours() === 22;
export const isNight = ms => (ms + OFFSET + 2 * 3600000) % DAY < 8 * 3600000;
export const isHomeBriefId = id => /^\d{8}-home-briefs$/.test(id);

export function credit(log, id, start, end) {
  // Discard suspended tabs and clock jumps. Split active intervals at Beijing midnight.
  if (end <= start || end - start > 60000) return;
  while (start < end) {
    const day = dayNumber(start);
    const until = Math.min(end, (day + 1) * DAY - OFFSET);
    const row = log[day] ??= {};
    row[id] = (row[id] || 0) + until - start;
    start = until;
  }
}

export function summarize(log, today) {
  const days = Object.keys(log).map(Number).filter(d => d <= today);
  const total = d => Object.values(log[d] || {}).reduce((sum, n) => sum + n, 0);
  const series = Array.from({ length: 30 }, (_, i) => total(today - 29 + i));
  let streak = 0;
  const last = total(today) ? today : today - 1;
  while (total(last - streak)) streak++;
  return {
    series, streak, days: days.length,
    all: days.reduce((sum, d) => sum + total(d), 0),
    titles: new Set(days.flatMap(d => Object.keys(log[d])).filter(id => !isHomeBriefId(id))).size,
  };
}
