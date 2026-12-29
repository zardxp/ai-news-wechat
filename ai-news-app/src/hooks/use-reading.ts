import { useEffect } from 'react';
import { credit } from '@/lib/reading.mjs';
import { localKey as key, updated } from '@/lib/device-sync';

type Log = Record<number, Record<string, number>>;

const IDLE_MS = 180000;
const MAX_STEP_MS = 60000;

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
    const active = () => document.visibilityState === 'visible';
    let start = active() ? Date.now() : 0;
    let deadline = start + IDLE_MS;
    function flush() {
      const now = Date.now();
      if (start && now > start && now - start <= MAX_STEP_MS && start < deadline) {
        const log = readLog();
        if (log) {
          credit(log, id, start, Math.min(now, deadline));
          try {
            localStorage.setItem(key, JSON.stringify(log));
            window.dispatchEvent(new Event(updated));
          } catch { /* Reading remains available if storage is disabled. */ }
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
      deadline = now + IDLE_MS;
    }
    function visibility() { if (active()) resume(); else pause(); }
    const docActivity = ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart', 'touchmove'];
    const winActivity = ['focus', 'pageshow'];
    docActivity.forEach(e => document.addEventListener(e, resume, { passive: true, capture: true }));
    winActivity.forEach(e => window.addEventListener(e, resume, { passive: true }));
    window.addEventListener('pagehide', pause);
    document.addEventListener('visibilitychange', visibility);
    const timer = window.setInterval(() => { if (start) flush(); }, 5000);
    return () => {
      pause();
      clearInterval(timer);
      docActivity.forEach(e => document.removeEventListener(e, resume, { capture: true }));
      winActivity.forEach(e => window.removeEventListener(e, resume));
      window.removeEventListener('pagehide', pause);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [id]);
}
