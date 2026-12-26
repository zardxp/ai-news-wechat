import { useEffect } from 'react';
import { credit } from '@/lib/reading.mjs';

import { localKey as key } from '@/lib/device-sync';
type Log = Record<number, Record<string, number>>;

export function readLog(): Log | null {
  try {
    const log = JSON.parse(localStorage.getItem(key) || '{}');
    if (!log || typeof log !== 'object' || Array.isArray(log)) return null;
    for (const [day, row] of Object.entries(log)) {
      if (!/^\d+$/.test(day) || !row || typeof row !== 'object' ||
        !Object.values(row).every(n => typeof n === 'number' && Number.isSafeInteger(n) && n > 0)) return null;
    }
    return log;
  } catch { return null; }
}

export function useReading(id?: string) {
  useEffect(() => {
    if (!id) return;
    const active = () => document.visibilityState === 'visible' && document.hasFocus();
    let start = active() ? Date.now() : 0;
    let deadline = start + 90000;
    function flush() {
      const now = Date.now();
      if (start && now > start && now - start <= 15000 && start < deadline) {
        const log = readLog();
        if (log) {
          credit(log, id, start, Math.min(now, deadline));
          try { localStorage.setItem(key, JSON.stringify(log)); }
          catch { /* Reading remains available if storage is disabled. */ }
        }
      }
      start = active() ? now : 0;
    }
    function pause() { flush(); start = 0; }
    function resume() {
      if (!active()) return;
      const now = Date.now();
      if (!start || now > deadline) {
        flush();
        start = now;
      }
      deadline = now + 90000;
    }
    function visibility() { if (active()) resume(); else pause(); }
    const activity = ['pointerdown', 'keydown', 'scroll', 'touchmove', 'focus', 'pageshow'];
    activity.forEach(e => window.addEventListener(e, resume, { passive: true }));
    window.addEventListener('blur', pause);
    window.addEventListener('pagehide', pause);
    document.addEventListener('visibilitychange', visibility);
    const timer = window.setInterval(() => { if (start) flush(); }, 5000);
    return () => {
      pause();
      clearInterval(timer);
      activity.forEach(e => window.removeEventListener(e, resume));
      window.removeEventListener('blur', pause);
      window.removeEventListener('pagehide', pause);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [id]);
}
