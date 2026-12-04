import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

export type LightboxImage = {
  src: string;
  caption: string;
  alt: string;
};

type Props = {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onIndexChange: (next: number) => void;
};

const MIN_SCALE = 1;
const MAX_SCALE = 3.5;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function touchDistance(t1: React.Touch, t2: React.Touch) {
  return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
}

export function ImageLightbox({ images, index, onClose, onIndexChange }: Props) {
  const current = images[index];
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const resetTransform = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setDragging(false);
  }, []);

  const goPrev = useCallback(() => {
    if (images.length <= 1) return;
    resetTransform();
    onIndexChange((index - 1 + images.length) % images.length);
  }, [images.length, index, onIndexChange, resetTransform]);

  const goNext = useCallback(() => {
    if (images.length <= 1) return;
    resetTransform();
    onIndexChange((index + 1) % images.length);
  }, [images.length, index, onIndexChange, resetTransform]);

  const applyScale = useCallback((nextScale: number) => {
    const clamped = clamp(Number(nextScale.toFixed(2)), MIN_SCALE, MAX_SCALE);
    setScale(clamped);
    if (clamped <= 1) {
      setOffset({ x: 0, y: 0 });
    }
  }, []);

  const toggleDoubleZoom = useCallback(() => {
    if (scale > 1.1) {
      resetTransform();
    } else {
      applyScale(2.2);
    }
  }, [applyScale, resetTransform, scale]);

  useEffect(() => {
    document.body.dataset.lightboxOpen = 'true';
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyScale(scale + 0.4);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        applyScale(scale - 0.4);
      } else if (e.key === '0') {
        e.preventDefault();
        resetTransform();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      delete document.body.dataset.lightboxOpen;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [applyScale, goNext, goPrev, onClose, resetTransform, scale]);

  // Wheel zoom on desktop
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setScale((prev) => {
        const next = clamp(Number((prev + delta).toFixed(2)), MIN_SCALE, MAX_SCALE);
        if (next <= 1) setOffset({ x: 0, y: 0 });
        return next;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  if (!current) return null;

  const onMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1 || e.button !== 0) return;
    e.preventDefault();
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset({ x: dragStartRef.current.ox + dx, y: dragStartRef.current.oy + dy });
  };

  const onMouseUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = { dist: touchDistance(e.touches[0], e.touches[1]), scale };
      dragStartRef.current = null;
      swipeStartRef.current = null;
      return;
    }
    if (e.touches.length === 1) {
      const t = e.touches[0];
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        lastTapRef.current = 0;
        toggleDoubleZoom();
        return;
      }
      lastTapRef.current = now;
      if (scale > 1) {
        dragStartRef.current = { x: t.clientX, y: t.clientY, ox: offset.x, oy: offset.y };
        setDragging(true);
      } else {
        swipeStartRef.current = { x: t.clientX, y: t.clientY };
      }
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dist = touchDistance(e.touches[0], e.touches[1]);
      const ratio = dist / Math.max(1, pinchStartRef.current.dist);
      applyScale(pinchStartRef.current.scale * ratio);
      return;
    }
    if (e.touches.length === 1 && scale > 1 && dragStartRef.current) {
      const t = e.touches[0];
      const dx = t.clientX - dragStartRef.current.x;
      const dy = t.clientY - dragStartRef.current.y;
      setOffset({ x: dragStartRef.current.ox + dx, y: dragStartRef.current.oy + dy });
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (pinchStartRef.current && e.touches.length < 2) {
      pinchStartRef.current = null;
    }
    if (swipeStartRef.current && e.changedTouches.length === 1 && scale <= 1) {
      const t = e.changedTouches[0];
      const dx = t.clientX - swipeStartRef.current.x;
      const dy = t.clientY - swipeStartRef.current.y;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx > 0) goPrev();
        else goNext();
      }
    }
    swipeStartRef.current = null;
    dragStartRef.current = null;
    setDragging(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="图片放大查看器"
      className="fixed inset-0 z-50 flex flex-col bg-stone-950/95 text-stone-100 backdrop-blur-sm select-none"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5">
        <div className="flex items-center gap-2 text-xs font-medium text-stone-300 sm:text-sm">
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-stone-100">
            {index + 1} / {images.length}
          </span>
          <span className="hidden text-stone-400 sm:inline">支持滚轮或双击放大，拖拽查看细节</span>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => applyScale(scale - 0.4)}
            disabled={scale <= MIN_SCALE}
            aria-label="缩小"
            title="缩小 (-)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-stone-100 transition hover:bg-white/20 disabled:opacity-35"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[3.2rem] text-center font-mono text-xs text-stone-200 sm:text-sm">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => applyScale(scale + 0.4)}
            disabled={scale >= MAX_SCALE}
            aria-label="放大"
            title="放大 (+)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-stone-100 transition hover:bg-white/20 disabled:opacity-35"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={resetTransform}
            disabled={scale === 1 && offset.x === 0 && offset.y === 0}
            aria-label="还原尺寸"
            title="还原尺寸 (0)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-stone-100 transition hover:bg-white/20 disabled:opacity-35"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭查看器"
            title="关闭 (Esc)"
            className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-[#b83b2b]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 中央图片交互区 */}
      <div
        ref={stageRef}
        className="relative flex flex-1 items-center justify-center overflow-hidden px-3 py-4 sm:px-14"
        style={{ touchAction: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="上一张"
            className="absolute left-2 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/80 sm:left-4 sm:h-11 sm:w-11"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <img
          src={current.src}
          alt={current.alt}
          draggable={false}
          onDoubleClick={(e) => {
            e.stopPropagation();
            toggleDoubleZoom();
          }}
          className="max-h-full max-w-full rounded-sm object-contain shadow-2xl"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: dragging ? 'none' : 'transform 160ms ease-out',
            cursor: scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
          }}
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="下一张"
            className="absolute right-2 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/80 sm:right-4 sm:h-11 sm:w-11"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* 底部图注 */}
      <div className="border-t border-white/10 bg-black/40 px-4 py-3 text-center">
        <p className="mx-auto max-w-3xl text-xs leading-6 text-stone-200 sm:text-sm">{current.caption}</p>
        <p className="mt-0.5 text-[11px] text-stone-400 sm:hidden">双指捏合或双击放大 · 左右滑动切换图片</p>
      </div>
    </div>
  );
}
