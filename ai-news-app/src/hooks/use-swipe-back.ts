import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/** 左缘响应区宽度（px）：从屏幕最左侧起手的滑动才判定为返回手势 */
const EDGE = 32;
/** 触发返回所需的横向位移（px） */
const TRIGGER = 72;
/** 纵向位移超过该值且大于横向位移时，视为页面滚动，放弃手势 */
const VERTICAL_TOLERANCE = 10;

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches ||
  // iOS 主屏应用
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/**
 * 应用内「左缘右滑返回」。
 *
 * 背景：网页版里这个手势由小米浏览器自己实现（浏览器级后退），装成 PWA 后应用以
 * standalone 模式运行、不再有浏览器 UI，手势不会自动生效，需要在页面内自行接管。
 * 为避免与浏览器自带手势重复触发，仅在 standalone 模式注册。
 */
export function useSwipeBack() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isStandalone()) return;

    let tracking = false;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let hint: HTMLDivElement | null = null;

    const showHint = (progress: number) => {
      if (!hint) {
        hint = document.createElement('div');
        hint.setAttribute('data-swipe-back-hint', '');
        hint.style.cssText = [
          'position:fixed',
          'left:0',
          'top:50%',
          'width:3px',
          'height:64px',
          'margin-top:-32px',
          'border-radius:0 3px 3px 0',
          'background:rgba(79,70,229,.9)',
          'box-shadow:0 0 10px rgba(79,70,229,.55)',
          'z-index:2147483647',
          'pointer-events:none',
          'transition:opacity .12s linear',
        ].join(';');
        document.body.appendChild(hint);
      }
      hint.style.opacity = String(Math.min(1, Math.max(0, progress)));
      hint.style.height = `${48 + 32 * Math.min(1, progress)}px`;
      hint.style.marginTop = `${-(48 + 32 * Math.min(1, progress)) / 2}px`;
    };

    const clearHint = () => {
      hint?.remove();
      hint = null;
    };

    const reset = () => {
      tracking = false;
      dx = 0;
      clearHint();
    };

    const goBack = () => {
      // 站内有上一页才回退，否则回首页；避免历史为空时直接关掉 PWA
      const idx = (window.history.state as { idx?: number } | null)?.idx;
      if (typeof idx === 'number' && idx > 0) {
        navigate(-1);
      } else {
        navigate('/', { replace: true });
      }
      navigator.vibrate?.(8);
    };

    const onStart = (e: TouchEvent) => {
      if (document.body.dataset.lightboxOpen === 'true') return reset();
      if (e.touches.length !== 1) return reset();
      const t = e.touches[0];
      if (t.clientX > EDGE) return reset();
      tracking = true;
      startX = t.clientX;
      startY = t.clientY;
      dx = 0;
    };

    const onMove = (e: TouchEvent) => {
      if (!tracking || e.touches.length !== 1) return;
      const t = e.touches[0];
      dx = t.clientX - startX;
      const dy = t.clientY - startY;
      // 先发生纵向滚动 → 判定为滚动而非返回
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > VERTICAL_TOLERANCE) {
        return reset();
      }
      if (dx <= 0) return clearHint();
      // 阻止左缘横向拖动时页面的横向橡皮筋/前进手势默认行为
      if (e.cancelable) e.preventDefault();
      showHint(dx / TRIGGER);
    };

    const onEnd = () => {
      const fired = tracking && dx >= TRIGGER;
      reset();
      if (fired) goBack();
    };

    window.addEventListener('touchstart', onStart, { passive: true, capture: true });
    window.addEventListener('touchmove', onMove, { passive: false, capture: true });
    window.addEventListener('touchend', onEnd, { passive: true, capture: true });
    window.addEventListener('touchcancel', reset, { passive: true, capture: true });

    return () => {
      clearHint();
      window.removeEventListener('touchstart', onStart, { capture: true });
      window.removeEventListener('touchmove', onMove, { capture: true });
      window.removeEventListener('touchend', onEnd, { capture: true });
      window.removeEventListener('touchcancel', reset, { capture: true });
    };
  }, [navigate]);
}
