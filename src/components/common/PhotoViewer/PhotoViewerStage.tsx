"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { isImageDecoded } from "@/lib/imagePreload";
import type { ViewerPlate } from "./types";
import styles from "./PhotoViewer.module.scss";

const SETTLE_EASE: [number, number, number, number] = [0.2, 1, 0.2, 1];
const MAX_ZOOM = 3;
const DEFAULT_TOGGLE_ZOOM = 2.25;

interface PhotoViewerStageProps {
  plate: ViewerPlate;
  canPrev: boolean;
  canNext: boolean;
  reduceMotion: boolean;
  transitionStyle: "dissolve" | "crossfade";
  showEdgeArrows: boolean;
  allowZoom: boolean;
  allowQuietMode: boolean;
  quietMode: boolean;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  onToggleQuietMode: () => void;
  onStep: (delta: -1 | 1) => void;
  onDismissGesture: () => void;
  onSlowPlateId: (plateId: string | null) => void;
}

interface GesturePoint {
  x: number;
  y: number;
}

export function PhotoViewerStage({
  plate,
  canPrev,
  canNext,
  reduceMotion,
  transitionStyle,
  showEdgeArrows,
  allowZoom,
  allowQuietMode,
  quietMode,
  zoom,
  onZoomChange,
  onToggleQuietMode,
  onStep,
  onDismissGesture,
  onSlowPlateId,
}: PhotoViewerStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const printBoxRef = useRef<HTMLDivElement>(null);

  // Track loaded high-res plates in state so revisited plates paint instantly
  const [loadedIds, setLoadedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  // Desktop pointer hover & directional zone state
  const [isPointerInStage, setIsPointerInStage] = useState(false);
  const [pointerSide, setPointerSide] = useState<"prev" | "next">("next");

  // Plate-scoped pan & drag state (resets cleanly on plate switch with zero effect setState)
  const [panState, setPanState] = useState<{
    plateId: string;
    x: number;
    y: number;
    active: boolean;
  }>({ plateId: "", x: 0, y: 0, active: false });

  const [dragState, setDragState] = useState<{
    plateId: string;
    x: number;
    y: number;
    active: boolean;
  }>({ plateId: "", x: 0, y: 0, active: false });

  // Refs for low-latency pointer/pinch tracking
  const activePointersRef = useRef<Map<number, GesturePoint>>(new Map());
  const dragModeRef = useRef<"none" | "pan" | "swipe-x" | "dismiss-y" | "pinch">(
    "none",
  );
  const dragStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    panX: number;
    panY: number;
    pointerType: string;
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

  const isCurrentLoaded =
    loadedIds.has(plate.id) || isImageDecoded(plate.src, "100vw");
  const pan =
    zoom > 1.01 && panState.plateId === plate.id
      ? { x: panState.x, y: panState.y }
      : { x: 0, y: 0 };
  const isPanning =
    zoom > 1.01 && panState.plateId === plate.id && panState.active;
  const dragOffset =
    dragState.plateId === plate.id
      ? { x: dragState.x, y: dragState.y }
      : { x: 0, y: 0 };
  const isDraggingTouch =
    dragState.plateId === plate.id && dragState.active;

  // Reset gesture refs whenever active plate changes
  useEffect(() => {
    dragModeRef.current = "none";
    dragStartRef.current = null;
    pinchStartRef.current = null;
    activePointersRef.current.clear();
  }, [plate.id]);

  // Clean up any pending single-tap timer on unmount
  useEffect(() => {
    return () => {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
      }
    };
  }, []);

  // Pulse the 1.5px progress hairline only if full-res decode takes > 350 ms
  useEffect(() => {
    if (isCurrentLoaded) return;
    const timer = window.setTimeout(() => {
      onSlowPlateId(plate.id);
    }, 350);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isCurrentLoaded, onSlowPlateId, plate.id]);

  const handlePlateLoad = useCallback(
    (id: string) => {
      setLoadedIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      if (id === plate.id) {
        onSlowPlateId(null);
      }
    },
    [onSlowPlateId, plate.id],
  );

  const clampPan = useCallback(
    (x: number, y: number, scale: number): GesturePoint => {
      if (scale <= 1.001) return { x: 0, y: 0 };
      const box = printBoxRef.current?.getBoundingClientRect();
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
      const clampedZoom = Math.min(MAX_ZOOM, Math.max(1, targetZoom));
      if (clampedZoom <= 1.01) {
        onZoomChange(1);
        setPanState({ plateId: plate.id, x: 0, y: 0, active: false });
        return;
      }

      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) {
        onZoomChange(clampedZoom);
        return;
      }

      const centerX = stage.left + stage.width / 2;
      const centerY = stage.top + stage.height / 2;
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const ratio = clampedZoom / Math.max(1, zoom);
      const nextX = pan.x * ratio - dx * (ratio - 1);
      const nextY = pan.y * ratio - dy * (ratio - 1);
      const clamped = clampPan(nextX, nextY, clampedZoom);

      onZoomChange(clampedZoom);
      setPanState({
        plateId: plate.id,
        x: clamped.x,
        y: clamped.y,
        active: false,
      });
    },
    [clampPan, onZoomChange, pan.x, pan.y, plate.id, zoom],
  );

  // macOS trackpad pinch-to-zoom (Ctrl + wheel)
  useEffect(() => {
    if (!allowZoom) return;
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = -e.deltaY * 0.012;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(1, zoom * (1 + delta)));
      zoomAtPoint(nextZoom, e.clientX, e.clientY);
    };

    stage.addEventListener("wheel", handleWheel, { passive: false });
    return () => stage.removeEventListener("wheel", handleWheel);
  }, [allowZoom, zoom, zoomAtPoint]);

  const sideAt = (clientX: number): "prev" | "next" => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return "next";
    return clientX < rect.left + rect.width * 0.42 ? "prev" : "next";
  };

  const canStepCurrentSide =
    (pointerSide === "prev" && canPrev) || (pointerSide === "next" && canNext);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger touch pinch start
    if (allowZoom && activePointersRef.current.size === 2) {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      dragModeRef.current = "pinch";
      didMoveRef.current = true;
      setDragState({ plateId: plate.id, x: 0, y: 0, active: true });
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
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      panX: pan.x,
      panY: pan.y,
      pointerType: e.pointerType,
    };

    if (zoom > 1.01) {
      dragModeRef.current = "pan";
      setPanState({ plateId: plate.id, x: pan.x, y: pan.y, active: true });
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (e.pointerType !== "mouse") {
      dragModeRef.current = "none";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      setIsPointerInStage(true);
      setPointerSide(sideAt(e.clientX));
    }

    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Pinch-to-zoom update
    if (
      dragModeRef.current === "pinch" &&
      activePointersRef.current.size === 2 &&
      pinchStartRef.current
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
        plateId: plate.id,
        x: clamped.x,
        y: clamped.y,
        active: true,
      });
      return;
    }

    const start = dragStartRef.current;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.hypot(dx, dy) > 6) {
      didMoveRef.current = true;
    }

    // Panning while zoomed
    if (dragModeRef.current === "pan" && zoom > 1.01) {
      const clamped = clampPan(start.panX + dx, start.panY + dy, zoom);
      setPanState({
        plateId: plate.id,
        x: clamped.x,
        y: clamped.y,
        active: true,
      });
      return;
    }

    // Touch single-finger swipe or pull-to-dismiss at 1× zoom
    if (start.pointerType !== "mouse" && zoom <= 1.01) {
      if (dragModeRef.current === "none" && Math.hypot(dx, dy) > 10) {
        if (dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.25) {
          dragModeRef.current = "dismiss-y";
        } else if (Math.abs(dx) > Math.abs(dy)) {
          dragModeRef.current = "swipe-x";
        }
      }

      if (dragModeRef.current === "swipe-x") {
        const atBoundary = (dx > 0 && !canPrev) || (dx < 0 && !canNext);
        const dampedX = atBoundary ? dx * 0.22 : dx;
        setDragState({ plateId: plate.id, x: dampedX, y: 0, active: true });
      } else if (dragModeRef.current === "dismiss-y") {
        setDragState({
          plateId: plate.id,
          x: dx * 0.18,
          y: Math.max(0, dy),
          active: true,
        });
      }
    }
  };

  const finishPointer = (
    e: ReactPointerEvent<HTMLDivElement>,
    cancelled = false,
  ) => {
    activePointersRef.current.delete(e.pointerId);

    if (dragModeRef.current === "pinch") {
      if (activePointersRef.current.size < 2) {
        dragModeRef.current = "none";
        pinchStartRef.current = null;
        setDragState({ plateId: plate.id, x: 0, y: 0, active: false });
        setPanState((prev) => ({ ...prev, active: false }));
        if (zoom < 1.06) {
          onZoomChange(1);
          setPanState({ plateId: plate.id, x: 0, y: 0, active: false });
        }
      }
      return;
    }

    const start = dragStartRef.current;
    const mode = dragModeRef.current;
    dragStartRef.current = null;
    dragModeRef.current = "none";
    setPanState((prev) => ({ ...prev, active: false }));
    setDragState({ plateId: plate.id, x: 0, y: 0, active: false });

    if (!start || cancelled) {
      return;
    }

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dt = Math.max(16, performance.now() - start.time);
    const vx = dx / dt;
    const vy = dy / dt;

    if (mode === "swipe-x") {
      const stageWidth = stageRef.current?.clientWidth || window.innerWidth;
      const threshold = Math.min(96, stageWidth * 0.22);

      if ((dx < -threshold || vx < -0.45) && canNext) {
        onStep(1);
      } else if ((dx > threshold || vx > 0.45) && canPrev) {
        onStep(-1);
      }
      return;
    }

    if (mode === "dismiss-y") {
      if (dy > 96 || vy > 0.55) {
        onDismissGesture();
      }
      return;
    }

    if (mode === "pan") {
      // Double-click while zoomed resets cleanly to 1×
      if (!didMoveRef.current && start.pointerType === "mouse") {
        const now = performance.now();
        const prev = lastTapRef.current;
        if (
          prev &&
          now - prev.time < 300 &&
          Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 28
        ) {
          lastTapRef.current = null;
          onZoomChange(1);
          setPanState({ plateId: plate.id, x: 0, y: 0, active: false });
          return;
        }
        lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
      }
      return;
    }

    // Touch taps (never step plates on touch!): double-tap zooms, single-tap toggles Quiet HUD
    if (start.pointerType !== "mouse" && !didMoveRef.current) {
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
      return;
    }

    // Desktop mouse click at 1× zoom: instant left/right stepping with zero lag
    if (
      start.pointerType === "mouse" &&
      !didMoveRef.current &&
      zoom <= 1.01
    ) {
      const side = sideAt(e.clientX);
      setPointerSide(side);
      if (side === "prev" && canPrev) {
        onStep(-1);
      } else if (side === "next" && canNext) {
        onStep(1);
      }
    }
  };

  // Visual transform for live touch swipe / pull-to-dismiss / focal zoom
  const dismissProgress =
    dragOffset.y > 0 ? Math.min(1, dragOffset.y / 260) : 0;
  const dismissScale = 1 - dismissProgress * 0.08;
  const dismissOpacity = 1 - dismissProgress * 0.42;

  const transformStyle: CSSProperties =
    zoom > 1.01
      ? {
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transition:
            isPanning || isDraggingTouch || reduceMotion
              ? "none"
              : "transform 0.28s cubic-bezier(0.2, 1, 0.2, 1)",
        }
      : {
          transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(${dismissScale})`,
          opacity: dismissOpacity,
          transition:
            isDraggingTouch || reduceMotion
              ? "none"
              : "transform 0.28s cubic-bezier(0.2, 1, 0.2, 1), opacity 0.22s ease",
        };

  const cursorMode =
    zoom > 1.01
      ? isPanning
        ? "grabbing"
        : "grab"
      : isPointerInStage && canStepCurrentSide
        ? pointerSide
        : "idle";

  const fadeDuration = reduceMotion
    ? 0.08
    : transitionStyle === "crossfade"
      ? 0.18
      : 0.2;

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-cursor={cursorMode}
      data-zoomed={zoom > 1.01 ? "true" : "false"}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          setIsPointerInStage(true);
          setPointerSide(sideAt(e.clientX));
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          setIsPointerInStage(false);
          if (dragModeRef.current !== "pan") {
            activePointersRef.current.delete(e.pointerId);
            dragStartRef.current = null;
          }
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
    >
      {showEdgeArrows && zoom <= 1.01 && (
        <>
          <span
            aria-hidden="true"
            className={`${styles.edgeCue} ${styles.edgePrev} ${
              !canPrev || quietMode
                ? styles.edgeCueHidden
                : isPointerInStage && pointerSide === "prev"
                  ? styles.edgeCueActive
                  : ""
            }`}
          >
            <svg
              width="34"
              height="12"
              viewBox="0 0 34 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M33 6H2M2 6L7.5 1M2 6L7.5 11"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>
          </span>

          <span
            aria-hidden="true"
            className={`${styles.edgeCue} ${styles.edgeNext} ${
              !canNext || quietMode
                ? styles.edgeCueHidden
                : isPointerInStage && pointerSide === "next"
                  ? styles.edgeCueActive
                  : ""
            }`}
          >
            <svg
              width="34"
              height="12"
              viewBox="0 0 34 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1 6H32M32 6L26.5 1M32 6L26.5 11"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>
          </span>
        </>
      )}

      <div className={styles.stageViewport}>
        <AnimatePresence initial={false}>
          <motion.div
            key={plate.id}
            className={styles.plateLayer}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: fadeDuration, ease: SETTLE_EASE }}
          >
            <div
              ref={printBoxRef}
              className={styles.printBox}
              style={
                {
                  "--plate-ratio": plate.ratio,
                  ...transformStyle,
                } as CSSProperties
              }
            >
              {/* Cached thumb underlay eliminates black flashes while high-res decodes */}
              <Image
                src={plate.thumb}
                alt=""
                aria-hidden="true"
                fill
                loading="eager"
                sizes="(min-width: 768px) 260px, 46vw"
                className={styles.thumbImage}
                draggable={false}
              />

              <Image
                src={plate.src}
                alt={plate.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="100vw"
                className={`${styles.fullImage} ${
                  isCurrentLoaded ? styles.fullImageReady : ""
                }`}
                draggable={false}
                onLoad={() => handlePlateLoad(plate.id)}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
