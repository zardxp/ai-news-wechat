import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Smartphone, X, ZoomIn, ZoomOut } from 'lucide-react';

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

type LandscapeMode = 'off' | 'native' | 'css';

type LockableScreenOrientation = ScreenOrientation & {
  lock?: (
    orientation:
      | 'any'
      | 'natural'
      | 'landscape'
      | 'portrait'
      | 'portrait-primary'
      | 'portrait-secondary'
      | 'landscape-primary'
      | 'landscape-secondary',
  ) => Promise<void>;
  unlock?: () => void;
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
  const [landscapeMode, setLandscapeMode] = useState<LandscapeMode>('off');
  const [isViewportLandscape, setIsViewportLandscape] = useState(
    () => typeof window !== 'undefined' && window.innerWidth > window.innerHeight,
  );
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const landscapeModeRef = useRef<LandscapeMode>('off');
  const prevViewportLandscapeRef = useRef(isViewportLandscape);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const updateLandscapeMode = useCallback((next: LandscapeMode) => {
    landscapeModeRef.current = next;
    setLandscapeMode(next);
  }, []);

  const exitNativeLandscape = useCallback(async () => {
    try {
      const orientation = screen.orientation as LockableScreenOrientation | undefined;
      orientation?.unlock?.();
    } catch {
      // 忽略浏览器不支持解除方向锁定的情况
    }
    try {
      if (document.fullscreenElement === dialogRef.current) {
        await document.exitFullscreen();
      }
    } catch {
      // 忽略退出全屏异常
    }
  }, []);

  const resetTransform = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setDragging(false);
  }, []);

  const handleClose = useCallback(() => {
    if (landscapeModeRef.current === 'native') {
      void exitNativeLandscape();
    }
    updateLandscapeMode('off');
    onClose();
  }, [exitNativeLandscape, onClose, updateLandscapeMode]);

  const toggleLandscape = useCallback(async () => {
    resetTransform();

    if (landscapeModeRef.current !== 'off') {
      if (landscapeModeRef.current === 'native') {
        await exitNativeLandscape();
      }
      updateLandscapeMode('off');
      return;
    }

    let enteredFullscreen = false;
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.requestFullscreen === 'function') {
      const orientation = screen.orientation as LockableScreenOrientation | undefined;
      if (typeof orientation?.lock === 'function') {
        try {
          if (!document.fullscreenElement) {
            await dialog.requestFullscreen();
            enteredFullscreen = true;
          }
          await orientation.lock('landscape');
          updateLandscapeMode('native');
          return;
        } catch {
          if (enteredFullscreen && document.fullscreenElement === dialog) {
            try {
              await document.exitFullscreen();
            } catch {
              // 忽略回退全屏异常
            }
          }
        }
      }
    }

    // 微信/飞书内置 WebView 或系统锁定竖屏时，使用容器内 90° 横向旋转兜底。
    if (window.innerHeight >= window.innerWidth) {
      updateLandscapeMode('css');
    }
  }, [exitNativeLandscape, resetTransform, updateLandscapeMode]);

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
        handleClose();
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
  }, [applyScale, goNext, goPrev, handleClose, resetTransform, scale]);

  // 监听图片舞台尺寸，确保 CSS 横屏旋转后图片能按长边铺满屏幕高度。
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = (w: number, h: number) => {
      const nextW = Math.round(w);
      const nextH = Math.round(h);
      setStageSize((prev) => (prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }));
    };

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (rect) updateSize(rect.width, rect.height);
      });
      observer.observe(el);
      return () => observer.disconnect();
    }

    const onResize = () => {
      const rect = el.getBoundingClientRect();
      updateSize(rect.width, rect.height);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 同步系统全屏状态与物理横竖屏切换，避免物理旋转后叠加 CSS 旋转。
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && landscapeModeRef.current === 'native') {
        try {
          const orientation = screen.orientation as LockableScreenOrientation | undefined;
          orientation?.unlock?.();
        } catch {
          // 忽略浏览器不支持解除方向锁定的情况
        }
        updateLandscapeMode('off');
        resetTransform();
      }
    };

    const onViewportChange = () => {
      const nextLandscape = window.innerWidth > window.innerHeight;
      setIsViewportLandscape(nextLandscape);
      if (nextLandscape && landscapeModeRef.current === 'css') {
        updateLandscapeMode('off');
        setOffset({ x: 0, y: 0 });
      } else if (prevViewportLandscapeRef.current !== nextLandscape) {
        setOffset({ x: 0, y: 0 });
      }
      prevViewportLandscapeRef.current = nextLandscape;
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('resize', onViewportChange);
    screen.orientation?.addEventListener?.('change', onViewportChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('resize', onViewportChange);
      screen.orientation?.removeEventListener?.('change', onViewportChange);
    };
  }, [resetTransform, updateLandscapeMode]);

  useEffect(() => {
    return () => {
      if (landscapeModeRef.current === 'native') {
        void exitNativeLandscape();
      }
    };
  }, [exitNativeLandscape]);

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

  const isCssLandscape = landscapeMode === 'css';
  const showLandscapeToggle = landscapeMode !== 'off' || !isViewportLandscape;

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
      if (isCssLandscape) {
        if (Math.abs(dy) > 56 && Math.abs(dy) > Math.abs(dx) * 1.4) {
          if (dy > 0) goPrev();
          else goNext();
        }
      } else if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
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
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="图片放大查看器"
      className="fixed inset-0 z-50 flex flex-col bg-stone-950/95 text-stone-100 backdrop-blur-sm select-none"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5 [@media(max-height:520px)]:py-1.5">
        <div className="flex items-center gap-2 text-xs font-medium text-stone-300 sm:text-sm">
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-stone-100">
            {index + 1} / {images.length}
          </span>
          <span className="hidden text-stone-400 sm:inline">支持滚轮或双击放大，拖拽查看细节</span>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          {showLandscapeToggle && (
            <button
              type="button"
              onClick={() => void toggleLandscape()}
              aria-label={landscapeMode !== 'off' ? '退出横屏查看' : '横屏查看'}
              title={landscapeMode !== 'off' ? '退出横屏查看' : '横屏查看'}
              className={
                landscapeMode !== 'off'
                  ? 'inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-white px-2.5 text-xs font-semibold text-stone-950 transition hover:bg-stone-200 sm:h-9 sm:px-3'
                  : 'inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 text-xs font-medium text-stone-100 transition hover:bg-white/20 sm:h-9 sm:px-3'
              }
            >
              <Smartphone className={landscapeMode !== 'off' ? 'h-3.5 w-3.5' : 'h-3.5 w-3.5 rotate-90'} />
              <span>{landscapeMode !== 'off' ? '竖屏' : '横屏'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => applyScale(scale - 0.4)}
            disabled={scale <= MIN_SCALE}
            aria-label="缩小"
            title="缩小 (-)"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-100 transition hover:bg-white/20 disabled:opacity-35 sm:h-9 sm:w-9"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[2.6rem] text-center font-mono text-xs text-stone-200 sm:min-w-[3.2rem] sm:text-sm">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => applyScale(scale + 0.4)}
            disabled={scale >= MAX_SCALE}
            aria-label="放大"
            title="放大 (+)"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-100 transition hover:bg-white/20 disabled:opacity-35 sm:h-9 sm:w-9"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={resetTransform}
            disabled={scale === 1 && offset.x === 0 && offset.y === 0}
            aria-label="还原尺寸"
            title="还原尺寸 (0)"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-100 transition hover:bg-white/20 disabled:opacity-35 sm:h-9 sm:w-9"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="关闭查看器"
            title="关闭 (Esc)"
            className="ml-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-[#b83b2b] sm:ml-1 sm:h-9 sm:w-9"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 中央图片交互区 */}
      <div
        ref={stageRef}
        className={`relative flex flex-1 items-center justify-center overflow-hidden ${
          isCssLandscape ? 'p-2' : 'px-3 py-4 sm:px-14 [@media(max-height:520px)]:py-2'
        }`}
        style={{ touchAction: 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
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
          className={
            isCssLandscape
              ? 'shrink-0 rounded-sm object-contain shadow-2xl'
              : 'max-h-full max-w-full rounded-sm object-contain shadow-2xl'
          }
          style={{
            ...(isCssLandscape && stageSize.w > 0 && stageSize.h > 0
              ? {
                  maxWidth: `${Math.max(120, stageSize.h - 16)}px`,
                  maxHeight: `${Math.max(120, stageSize.w - 16)}px`,
                  width: 'auto',
                  height: 'auto',
                }
              : {}),
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})${
              isCssLandscape ? ' rotate(90deg)' : ''
            }`,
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
      <div className="border-t border-white/10 bg-black/40 px-4 py-3 text-center [@media(max-height:520px)]:py-1.5">
        <p className="mx-auto max-w-3xl text-xs leading-6 text-stone-200 sm:text-sm [@media(max-height:520px)]:line-clamp-2">
          {current.caption}
        </p>
        <p className="mt-0.5 text-[11px] text-stone-400 sm:hidden [@media(max-height:520px)]:hidden">
          {isCssLandscape
            ? '已切换横屏 · 双指捏合或双击放大 · 上下滑动切换图片'
            : '双指捏合或双击放大 · 支持横屏或点击右上角切换横屏'}
        </p>
      </div>
    </div>
  );
}
