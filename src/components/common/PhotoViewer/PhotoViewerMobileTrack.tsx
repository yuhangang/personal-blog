"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import { isImageDecoded } from "@/lib/imagePreload";
import type { ViewerPlate } from "./types";
import styles from "./PhotoViewer.module.scss";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const MAX_ZOOM = 3;
const DEFAULT_TOGGLE_ZOOM = 2.25;

interface PhotoViewerMobileTrackProps {
  plates: ViewerPlate[];
  activeIndex: number;
  reduceMotion: boolean;
  allowZoom: boolean;
  allowQuietMode: boolean;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  onSelectIndex: (nextIndex: number) => void;
  onScrollProgressChange: (fraction: number | null) => void;
  onToggleQuietMode: () => void;
  onDismissGesture: () => void;
  onSlowPlateId: (plateId: string | null) => void;
}

interface GesturePoint {
  x: number;
  y: number;
}

interface SnapEvent extends Event {
  snapTargetInline?: Element | null;
}

/**
 * Native continuous horizontal scroll-snap track for mobile/touch viewports.
 * All plates sit side by side inside a compositor-driven `overflow-x: auto`
 * strip (`scroll-snap-type: x mandatory; scroll-snap-stop: normal`), so
 * dragging or flicking glides continuously from print to print with real-time
 * caption, counter, and progress-hairline sync.
 */
export function PhotoViewerMobileTrack({
  plates,
  activeIndex,
  reduceMotion,
  allowZoom,
  allowQuietMode,
  zoom,
  onZoomChange,
  onSelectIndex,
  onScrollProgressChange,
  onToggleQuietMode,
  onDismissGesture,
  onSlowPlateId,
}: PhotoViewerMobileTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const activePrintBoxRef = useRef<HTMLDivElement>(null);

  const [loadedIds, setLoadedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  // Plate-scoped focal pan state when zoomed > 1×
  const [panState, setPanState] = useState<{
    plateId: string;
    x: number;
    y: number;
    active: boolean;
  }>({ plateId: "", x: 0, y: 0, active: false });

  // Vertical pull-to-dismiss state (only when not zoomed and not scrolling X)
  const [dismissY, setDismissY] = useState(0);
  const [isDismissDragging, setIsDismissDragging] = useState(false);

  // Sync refs so native momentum scroll never fights React state updates
  const activeIndexRef = useRef(activeIndex);
  const syncedIndexRef = useRef(activeIndex);
  const programmaticTargetRef = useRef<number | null>(null);
  const isInitializedRef = useRef(false);
  const lastWidthRef = useRef(0);
  const onSelectIndexRef = useRef(onSelectIndex);
  const onScrollProgressRef = useRef(onScrollProgressChange);

  // Gesture refs for tap, double-tap, pinch, pan, and vertical pull-to-dismiss
  const activePointersRef = useRef<Map<number, GesturePoint>>(new Map());
  const gestureModeRef = useRef<"none" | "pan" | "dismiss-y" | "pinch">("none");
  const gestureStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    scrollLeft: number;
    panX: number;
    panY: number;
  } | null>(null);
  const pinchStartRef = useRef<{
    distance: number;
    zoom: number;
    panX: number;
    panY: number;
    midX: number;
    midY: number;
  } | null>(null);
  const didMoveRef = useRef(false);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const singleTapTimerRef = useRef<number | null>(null);

  const activePlate = plates[activeIndex] ?? plates[0];
  const isCurrentLoaded = activePlate
    ? loadedIds.has(activePlate.id) || isImageDecoded(activePlate.src, "100vw")
    : true;

  const pan =
    zoom > 1.01 && activePlate && panState.plateId === activePlate.id
      ? { x: panState.x, y: panState.y }
      : { x: 0, y: 0 };
  const isPanning =
    zoom > 1.01 && activePlate && panState.plateId === activePlate.id && panState.active;

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    onSelectIndexRef.current = onSelectIndex;
    onScrollProgressRef.current = onScrollProgressChange;
  }, [activeIndex, onScrollProgressChange, onSelectIndex]);

  // Clear continuous progress override on unmount
  useEffect(() => {
    return () => {
      onScrollProgressRef.current(null);
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
      }
    };
  }, []);

  // Pulse the 1.5px progress hairline only if active plate decode takes > 350ms
  useEffect(() => {
    if (!activePlate || isCurrentLoaded) return;
    const timer = window.setTimeout(() => {
      onSlowPlateId(activePlate.id);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [activePlate, isCurrentLoaded, onSlowPlateId]);

  const handlePlateLoad = useCallback(
    (id: string) => {
      setLoadedIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      if (activePlate && id === activePlate.id) {
        onSlowPlateId(null);
      }
    },
    [activePlate, onSlowPlateId],
  );

  // Align track instantaneously on first non-zero layout and on viewport resize
  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const align = () => {
      const width = track.clientWidth;
      if (width <= 0) return;

      if (!isInitializedRef.current || Math.abs(width - lastWidthRef.current) > 1) {
        lastWidthRef.current = width;
        isInitializedRef.current = true;
        syncedIndexRef.current = activeIndexRef.current;
        programmaticTargetRef.current = null;
        track.scrollLeft = activeIndexRef.current * width;
      }
    };

    align();
    const ro = new ResizeObserver(align);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  // Respond to external/programmatic activeIndex changes (Previous/Next buttons or keys)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !isInitializedRef.current) return;
    if (activeIndex === syncedIndexRef.current) return;

    const width = track.clientWidth;
    if (width <= 0) return;

    syncedIndexRef.current = activeIndex;
    const targetLeft = activeIndex * width;
    const distance = Math.abs(track.scrollLeft - targetLeft);
    const useSmooth = !reduceMotion && distance <= width * 2.5;

    programmaticTargetRef.current = useSmooth ? activeIndex : null;
    track.scrollTo({
      left: targetLeft,
      behavior: useSmooth ? "smooth" : "auto",
    });
  }, [activeIndex, reduceMotion]);

  // Continuous real-time scroll & snap sync (scrollsnapchanging/change + rAF fallback)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const total = plates.length;
    const supportsSnapEvents =
      typeof HTMLElement !== "undefined" &&
      "onscrollsnapchanging" in HTMLElement.prototype;
    const supportsScrollEnd =
      typeof window !== "undefined" && "onscrollend" in window;

    let rafId: number | null = null;
    let settleTimer: number | null = null;

    const nearestIndexFromScroll = () => {
      const width = track.clientWidth;
      if (width <= 0) return syncedIndexRef.current;
      return Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / width)));
    };

    const syncProgress = () => {
      const width = track.clientWidth;
      if (width <= 0 || total <= 1) return;
      const continuousIndex = track.scrollLeft / width;
      const fraction = Math.min(1, Math.max(1 / total, (continuousIndex + 1) / total));
      onScrollProgressRef.current(fraction);
    };

    const commitIndex = (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= total) return;
      if (nextIndex !== syncedIndexRef.current) {
        syncedIndexRef.current = nextIndex;
        onSelectIndexRef.current(nextIndex);
      }
    };

    const handleSettle = () => {
      programmaticTargetRef.current = null;
      syncProgress();
      commitIndex(nearestIndexFromScroll());
    };

    const handleScroll = () => {
      if (!isInitializedRef.current) return;

      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          syncProgress();

          // Fallback eager sync when scrollsnapchanging is unavailable (Safari / Firefox)
          if (!supportsSnapEvents && programmaticTargetRef.current === null) {
            commitIndex(nearestIndexFromScroll());
          }
        });
      }

      if (!supportsScrollEnd) {
        if (settleTimer !== null) window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(handleSettle, 110);
      }
    };

    const handleSnapChanging = (event: Event) => {
      if (!isInitializedRef.current || programmaticTargetRef.current !== null) {
        return;
      }
      const target = (event as SnapEvent).snapTargetInline as HTMLElement | null;
      const raw = target?.dataset.slideIndex;
      if (raw === undefined) return;
      const parsed = Number(raw);
      if (Number.isInteger(parsed)) {
        commitIndex(parsed);
      }
    };

    const handleSnapChange = (event: Event) => {
      if (!isInitializedRef.current) return;
      programmaticTargetRef.current = null;
      const target = (event as SnapEvent).snapTargetInline as HTMLElement | null;
      const raw = target?.dataset.slideIndex;
      if (raw !== undefined) {
        const parsed = Number(raw);
        if (Number.isInteger(parsed)) {
          commitIndex(parsed);
          syncProgress();
          return;
        }
      }
      handleSettle();
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", handleSettle);
    }
    if (supportsSnapEvents) {
      track.addEventListener("scrollsnapchanging", handleSnapChanging);
      track.addEventListener("scrollsnapchange", handleSnapChange);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      track.removeEventListener("scroll", handleScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", handleSettle);
      }
      if (supportsSnapEvents) {
        track.removeEventListener("scrollsnapchanging", handleSnapChanging);
        track.removeEventListener("scrollsnapchange", handleSnapChange);
      }
    };
  }, [plates.length]);

  const clampPan = useCallback(
    (x: number, y: number, scale: number): GesturePoint => {
      if (scale <= 1.001) return { x: 0, y: 0 };
      const box = activePrintBoxRef.current?.getBoundingClientRect();
      if (!box) return { x: 0, y: 0 };
      const baseW = box.width / Math.max(1, zoom);
      const baseH = box.height / Math.max(1, zoom);
      const maxX = Math.max(0, ((scale - 1) * baseW) / 2);
      const maxY = Math.max(0, ((scale - 1) * baseH) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.min(maxY, Math.max(-maxY, y)),
      };
    },
    [zoom],
  );

  const zoomAtPoint = useCallback(
    (targetZoom: number, clientX: number, clientY: number) => {
      if (!activePlate) return;
      const clampedZoom = Math.min(MAX_ZOOM, Math.max(1, targetZoom));
      if (clampedZoom <= 1.01) {
        onZoomChange(1);
        setPanState({ plateId: activePlate.id, x: 0, y: 0, active: false });
        return;
      }

      const track = trackRef.current?.getBoundingClientRect();
      if (!track) {
        onZoomChange(clampedZoom);
        return;
      }

      const centerX = track.left + track.width / 2;
      const centerY = track.top + track.height / 2;
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const ratio = clampedZoom / Math.max(1, zoom);
      const nextX = pan.x * ratio - dx * (ratio - 1);
      const nextY = pan.y * ratio - dy * (ratio - 1);
      const clamped = clampPan(nextX, nextY, clampedZoom);

      onZoomChange(clampedZoom);
      setPanState({
        plateId: activePlate.id,
        x: clamped.x,
        y: clamped.y,
        active: false,
      });
    },
    [activePlate, clampPan, onZoomChange, pan.x, pan.y, zoom],
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger pinch-to-zoom on active print
    if (allowZoom && activePointersRef.current.size === 2) {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      gestureModeRef.current = "pinch";
      didMoveRef.current = true;
      pinchStartRef.current = {
        distance: Math.max(10, dist),
        zoom,
        panX: pan.x,
        panY: pan.y,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      return;
    }

    if (activePointersRef.current.size > 1) return;

    didMoveRef.current = false;
    gestureStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      scrollLeft: trackRef.current?.scrollLeft ?? 0,
      panX: pan.x,
      panY: pan.y,
    };

    if (zoom > 1.01 && activePlate) {
      gestureModeRef.current = "pan";
      setPanState({ plateId: activePlate.id, x: pan.x, y: pan.y, active: true });
      e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      gestureModeRef.current = "none";
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (
      gestureModeRef.current === "pinch" &&
      activePointersRef.current.size === 2 &&
      pinchStartRef.current &&
      activePlate
    ) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const start = pinchStartRef.current;
      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(1, start.zoom * (dist / start.distance)),
      );
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const clamped = clampPan(
        start.panX + (midX - start.midX),
        start.panY + (midY - start.midY),
        nextZoom,
      );

      onZoomChange(nextZoom);
      setPanState({
        plateId: activePlate.id,
        x: clamped.x,
        y: clamped.y,
        active: true,
      });
      return;
    }

    const start = gestureStartRef.current;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.hypot(dx, dy) > 8) {
      didMoveRef.current = true;
    }

    // Pan when zoomed in
    if (gestureModeRef.current === "pan" && zoom > 1.01 && activePlate) {
      const clamped = clampPan(start.panX + dx, start.panY + dy, zoom);
      setPanState({
        plateId: activePlate.id,
        x: clamped.x,
        y: clamped.y,
        active: true,
      });
      return;
    }

    // Downward pull-to-dismiss ONLY when horizontal track has not scrolled
    if (zoom <= 1.01 && gestureModeRef.current !== "dismiss-y") {
      const scrollDelta = Math.abs(
        (trackRef.current?.scrollLeft ?? 0) - start.scrollLeft,
      );
      if (scrollDelta < 4 && dy > 16 && dy > Math.abs(dx) * 1.45) {
        gestureModeRef.current = "dismiss-y";
        setIsDismissDragging(true);
      }
    }

    if (gestureModeRef.current === "dismiss-y") {
      setDismissY(Math.max(0, dy));
    }
  };

  const finishPointer = (
    e: ReactPointerEvent<HTMLDivElement>,
    cancelled = false,
  ) => {
    activePointersRef.current.delete(e.pointerId);

    if (gestureModeRef.current === "pinch") {
      if (activePointersRef.current.size < 2) {
        gestureModeRef.current = "none";
        pinchStartRef.current = null;
        setPanState((prev) => ({ ...prev, active: false }));
        if (zoom < 1.06 && activePlate) {
          onZoomChange(1);
          setPanState({ plateId: activePlate.id, x: 0, y: 0, active: false });
        }
      }
      return;
    }

    const start = gestureStartRef.current;
    const mode = gestureModeRef.current;
    gestureStartRef.current = null;
    gestureModeRef.current = "none";
    setPanState((prev) => ({ ...prev, active: false }));
    setIsDismissDragging(false);

    if (!start || cancelled) {
      setDismissY(0);
      return;
    }

    const dy = e.clientY - start.y;
    const dt = Math.max(16, performance.now() - start.time);
    const vy = dy / dt;

    if (mode === "dismiss-y") {
      setDismissY(0);
      if (dy > 96 || vy > 0.55) {
        onDismissGesture();
      }
      return;
    }

    if (mode === "pan") {
      if (!didMoveRef.current) {
        const now = performance.now();
        const prev = lastTapRef.current;
        if (
          prev &&
          now - prev.time < 280 &&
          Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 32 &&
          activePlate
        ) {
          lastTapRef.current = null;
          onZoomChange(1);
          setPanState({ plateId: activePlate.id, x: 0, y: 0, active: false });
          return;
        }
        lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
      }
      return;
    }

    // Clean tap check: ignore if track scrolled horizontally or finger moved
    const scrollDelta = Math.abs(
      (trackRef.current?.scrollLeft ?? 0) - start.scrollLeft,
    );
    if (didMoveRef.current || scrollDelta > 4) {
      return;
    }

    const now = performance.now();
    const prev = lastTapRef.current;

    if (
      allowZoom &&
      prev &&
      now - prev.time < 280 &&
      Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 32
    ) {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      lastTapRef.current = null;
      zoomAtPoint(
        zoom > 1.05 ? 1 : DEFAULT_TOGGLE_ZOOM,
        e.clientX,
        e.clientY,
      );
      return;
    }

    lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
    if (allowQuietMode) {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
      }
      singleTapTimerRef.current = window.setTimeout(
        () => {
          singleTapTimerRef.current = null;
          onToggleQuietMode();
        },
        allowZoom ? 240 : 0,
      );
    }
  };

  const dismissProgress = dismissY > 0 ? Math.min(1, dismissY / 260) : 0;
  const dismissScale = 1 - dismissProgress * 0.08;
  const dismissOpacity = 1 - dismissProgress * 0.42;

  const trackDismissStyle: CSSProperties =
    dismissY > 0
      ? {
          transform: `translate3d(0, ${dismissY}px, 0) scale(${dismissScale})`,
          opacity: dismissOpacity,
          transition: isDismissDragging
            ? "none"
            : reduceMotion
              ? "none"
              : "transform 0.26s cubic-bezier(0.2, 1, 0.2, 1), opacity 0.2s ease",
        }
      : {
          transform: "none",
          opacity: 1,
          transition: reduceMotion
            ? "none"
            : "transform 0.26s cubic-bezier(0.2, 1, 0.2, 1), opacity 0.2s ease",
        };

  const activeZoomStyle: CSSProperties | undefined =
    zoom > 1.01
      ? {
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transition:
            isPanning || reduceMotion
              ? "none"
              : "transform 0.26s cubic-bezier(0.2, 1, 0.2, 1)",
        }
      : undefined;

  return (
    <div
      ref={trackRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photographs"
      tabIndex={0}
      data-lenis-prevent
      data-zoomed={zoom > 1.01 ? "true" : "false"}
      className={`${styles.mobileTrack} ${
        zoom > 1.01 ? styles.mobileTrackZoomed : ""
      }`}
      style={trackDismissStyle}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
    >
      {plates.map((plate, i) => {
        const isActive = i === activeIndex;
        const distance = Math.abs(i - activeIndex);
        const shouldMountFull = distance <= 2;
        const isLoaded =
          loadedIds.has(plate.id) || isImageDecoded(plate.src, "100vw");

        return (
          <div
            key={plate.id}
            data-slide-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${plates.length}`}
            className={styles.mobileSlide}
          >
            <div className={styles.mobileSlideViewport}>
              <div
                ref={isActive ? activePrintBoxRef : undefined}
                className={styles.printBox}
                style={
                  {
                    "--plate-ratio": plate.ratio,
                    ...(isActive ? activeZoomStyle : undefined),
                  } as CSSProperties
                }
              >
                <Image
                  src={plate.thumb}
                  alt={shouldMountFull ? "" : plate.alt}
                  aria-hidden={shouldMountFull ? true : undefined}
                  fill
                  loading={distance <= 4 ? "eager" : "lazy"}
                  sizes="(min-width: 768px) 260px, 46vw"
                  className={styles.thumbImage}
                  draggable={false}
                />

                {shouldMountFull && (
                  <Image
                    src={plate.src}
                    alt={plate.alt}
                    fill
                    loading="eager"
                    fetchPriority={isActive ? "high" : "low"}
                    sizes="100vw"
                    className={`${styles.fullImage} ${
                      isLoaded ? styles.fullImageReady : ""
                    }`}
                    draggable={false}
                    onLoad={() => handlePlateLoad(plate.id)}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
