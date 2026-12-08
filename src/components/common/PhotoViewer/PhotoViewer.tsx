"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useReducedMotion } from "framer-motion";
import type { PhotoViewerProps } from "./types";
import { useTopLayerDialog } from "./useTopLayerDialog";
import { useAdjacentImagePreload } from "./useAdjacentImagePreload";
import { PhotoViewerStage } from "./PhotoViewerStage";
import { PhotoViewerMobileTrack } from "./PhotoViewerMobileTrack";
import { PhotoViewerSheet } from "./PhotoViewerSheet";
import styles from "./PhotoViewer.module.scss";

const DEFAULT_TOGGLE_ZOOM = 2.25;
const CONTINUOUS_SCROLL_QUERY =
  "(max-width: 767px), (hover: none) and (pointer: coarse)";

function subscribeContinuousScroll(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(CONTINUOUS_SCROLL_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getContinuousScrollSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(CONTINUOUS_SCROLL_QUERY).matches;
}

function getContinuousScrollServerSnapshot() {
  return false;
}

export function PhotoViewer({
  plates,
  groups,
  activeIndex,
  isSheetMode,
  onChangeIndex,
  onToggleSheet,
  onClose,
  sheetSummary,
  sheetBadge = "Index",
  padCount = true,
  transitionStyle = "dissolve",
  showEdgeArrows = true,
  showProgressHairline = true,
  allowZoom = true,
  allowQuietMode = true,
  sheetCellStyle = "framed",
  sheetTitleClassName,
  actionButtonClassName,
  renderActionLabel,
  themeVars,
  className,
  ariaLabels,
}: PhotoViewerProps) {
  const headingId = useId();
  const reduceMotion = Boolean(useReducedMotion());
  const useContinuousTrack = useSyncExternalStore(
    subscribeContinuousScroll,
    getContinuousScrollSnapshot,
    getContinuousScrollServerSnapshot,
  );
  const sheetToggleRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastActiveIndexRef = useRef<number | null>(activeIndex);
  const pushedHistoryRef = useRef(false);
  const closedViaPopstateRef = useRef(false);
  const requestCloseRef = useRef<(() => Promise<void>) | null>(null);

  const [zoomState, setZoomState] = useState<{
    plateId: string | null;
    value: number;
  }>({ plateId: null, value: 1 });
  const [quietMode, setQuietMode] = useState(false);
  const [slowPlateId, setSlowPlateId] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number | null>(null);

  const isOpen = activeIndex !== null;
  const lastIndex = Math.max(0, plates.length - 1);
  const activePlate =
    activeIndex !== null ? plates[activeIndex] ?? null : null;
  const activePlateId = activePlate?.id ?? null;

  // Derived transient states reset automatically on plate/mode/open transitions
  // with zero cascading setState-in-effect renders.
  const zoom =
    isOpen && !isSheetMode && activePlateId && zoomState.plateId === activePlateId
      ? zoomState.value
      : 1;
  const isQuietActive = isOpen && !isSheetMode && quietMode;
  const isLoadingSlow =
    isOpen && !isSheetMode && activePlateId !== null && slowPlateId === activePlateId;

  const setZoomForActive = useCallback(
    (updater: number | ((prev: number) => number)) => {
      if (!activePlateId) return;
      setZoomState((prev) => {
        const current = prev.plateId === activePlateId ? prev.value : 1;
        const next = typeof updater === "function" ? updater(current) : updater;
        return { plateId: activePlateId, value: next };
      });
    },
    [activePlateId],
  );

  useEffect(() => {
    if (activeIndex !== null) {
      lastActiveIndexRef.current = activeIndex;
    }
  }, [activeIndex]);

  // Warm Next.js-optimized candidates for adjacent plates
  useAdjacentImagePreload(plates, activeIndex, isOpen && !isSheetMode);

  const handleBeforeCancel = useCallback(() => {
    if (zoom > 1.01) {
      setZoomForActive(1);
      return true;
    }
    if (quietMode) {
      setQuietMode(false);
      return true;
    }
    return false;
  }, [quietMode, setZoomForActive, zoom]);

  const handleNativeClose = useCallback(() => {
    const finalIdx = lastActiveIndexRef.current;
    setZoomState({ plateId: null, value: 1 });
    setQuietMode(false);
    setSlowPlateId(null);
    setScrollProgress(null);

    if (
      typeof window !== "undefined" &&
      pushedHistoryRef.current &&
      !closedViaPopstateRef.current
    ) {
      pushedHistoryRef.current = false;
      const url = new URL(window.location.href);
      url.searchParams.delete("plate");
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    }
    closedViaPopstateRef.current = false;
    pushedHistoryRef.current = false;

    onClose(finalIdx);

    // Focus Return: focus the plate trigger matching the final viewed plate
    // after the parent rail syncs its scroll position.
    if (finalIdx !== null && typeof document !== "undefined") {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const trigger = document.querySelector<HTMLElement>(
            `[data-plate-index="${finalIdx}"]`,
          );
          trigger?.focus({ preventScroll: true });
        });
      });
    }
  }, [onClose]);

  const { dialogRef, requestClose } = useTopLayerDialog({
    isOpen,
    reduceMotion,
    onBeforeCancel: handleBeforeCancel,
    onNativeClose: handleNativeClose,
  });

  useEffect(() => {
    requestCloseRef.current = requestClose;
  }, [requestClose]);

  // URL as Source of Truth: sync active plate index to `?plate=N` and let
  // browser Back dismiss the open lightbox cleanly instead of leaving the route.
  useEffect(() => {
    if (typeof window === "undefined" || !isOpen || activeIndex === null) return;
    const url = new URL(window.location.href);
    url.searchParams.set("plate", String(activeIndex + 1));
    const nextHref = `${url.pathname}${url.search}${url.hash}`;

    if (!pushedHistoryRef.current) {
      pushedHistoryRef.current = true;
      closedViaPopstateRef.current = false;
      window.history.pushState(
        { ...(window.history.state ?? {}), __pvPlate: activeIndex + 1 },
        "",
        nextHref,
      );
    } else {
      window.history.replaceState(
        { ...(window.history.state ?? {}), __pvPlate: activeIndex + 1 },
        "",
        nextHref,
      );
    }
  }, [isOpen, activeIndex]);

  useEffect(() => {
    if (typeof window === "undefined" || !isOpen) return;
    const handlePopState = () => {
      if (!pushedHistoryRef.current) return;
      closedViaPopstateRef.current = true;
      pushedHistoryRef.current = false;
      void requestCloseRef.current?.();
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isOpen]);

  const handleToggleSheet = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setQuietMode(false);
        setZoomState({ plateId: null, value: 1 });
      }
      onToggleSheet(nextOpen);
    },
    [onToggleSheet],
  );

  const step = useCallback(
    (delta: -1 | 1) => {
      if (activeIndex === null) return;
      const next = Math.min(lastIndex, Math.max(0, activeIndex + delta));
      if (next !== activeIndex) {
        onChangeIndex(next);
      }
    },
    [activeIndex, lastIndex, onChangeIndex],
  );

  // Full keyboard navigation (native <dialog> handles Esc & focus containment)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key;

      if (key === "i" || key === "I") {
        e.preventDefault();
        handleToggleSheet(!isSheetMode);
        return;
      }

      if (isSheetMode) return;

      if (key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (key === "Home") {
        e.preventDefault();
        onChangeIndex(0);
      } else if (key === "End") {
        e.preventDefault();
        onChangeIndex(lastIndex);
      } else if (allowQuietMode && (key === "h" || key === "H")) {
        e.preventDefault();
        setQuietMode((prev) => !prev);
      } else if (allowZoom && (key === "z" || key === "Z")) {
        e.preventDefault();
        setZoomForActive((prev) => (prev > 1.05 ? 1 : DEFAULT_TOGGLE_ZOOM));
      } else if (allowZoom && (key === "+" || key === "=")) {
        e.preventDefault();
        setZoomForActive((prev) => Math.min(3, Number((prev + 0.5).toFixed(2))));
      } else if (allowZoom && key === "-") {
        e.preventDefault();
        setZoomForActive((prev) => Math.max(1, Number((prev - 0.5).toFixed(2))));
      } else if (allowZoom && key === "0") {
        e.preventDefault();
        setZoomForActive(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    allowQuietMode,
    allowZoom,
    handleToggleSheet,
    isOpen,
    isSheetMode,
    lastIndex,
    onChangeIndex,
    setZoomForActive,
    step,
  ]);

  const handleSheetSelect = useCallback(
    (index: number) => {
      onChangeIndex(index);
      handleToggleSheet(false);
      sheetToggleRef.current?.focus({ preventScroll: true });
    },
    [handleToggleSheet, onChangeIndex],
  );

  const label = (text: string) =>
    renderActionLabel ? renderActionLabel(text) : text;

  const btnClass = actionButtonClassName
    ? `${styles.textBtn} ${actionButtonClassName}`
    : styles.textBtn;

  const formattedIndex =
    activeIndex !== null
      ? padCount
        ? String(activeIndex + 1).padStart(2, "0")
        : String(activeIndex + 1)
      : "";
  const formattedTotal = padCount
    ? String(plates.length).padStart(2, "0")
    : String(plates.length);

  const progressFraction =
    useContinuousTrack && scrollProgress !== null
      ? scrollProgress
      : activeIndex !== null && plates.length > 1
        ? (activeIndex + 1) / plates.length
        : 1;

  const headerCaption = activePlate
    ? activePlate.location &&
      activePlate.caption &&
      activePlate.location !== activePlate.caption
      ? `${activePlate.location} — ${activePlate.caption}`
      : activePlate.caption
    : "";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={ariaLabels?.dialog ? undefined : headingId}
      aria-label={ariaLabels?.dialog}
      style={themeVars}
      className={`${styles.dialog} ${isSheetMode ? styles.dialogSheet : ""} ${
        isQuietActive ? styles.dialogQuiet : ""
      } ${className ?? ""}`}
    >
      {activePlate && activeIndex !== null && (
        <>
          <header
            className={styles.bar}
            onFocus={() => {
              if (quietMode) setQuietMode(false);
            }}
          >
            <h1 id={headingId} className={styles.heading} aria-live="polite">
              {isSheetMode ? (
                <>
                  <span className={styles.count}>{sheetBadge}</span>
                  <span className={styles.sheetSummary}>{sheetSummary}</span>
                </>
              ) : (
                <>
                  <span className={styles.count}>
                    {formattedIndex} / {formattedTotal}
                  </span>
                  <span className={styles.desktopCaption}>{headerCaption}</span>
                </>
              )}
            </h1>

            <div className={styles.actions}>
              <button
                ref={sheetToggleRef}
                type="button"
                className={btnClass}
                aria-pressed={isSheetMode}
                aria-label={
                  isSheetMode
                    ? (ariaLabels?.plate ?? "Return to photograph")
                    : (ariaLabels?.index ?? "Open contact sheet index")
                }
                onClick={() => handleToggleSheet(!isSheetMode)}
              >
                {label(isSheetMode ? "Plate" : "Index")}
              </button>

              <button
                ref={closeButtonRef}
                type="button"
                className={btnClass}
                aria-label={ariaLabels?.close ?? "Close photo viewer"}
                data-pv-initial-focus
                autoFocus
                onClick={() => void requestClose()}
              >
                {label("Close")}
              </button>
            </div>
          </header>

          {isSheetMode ? (
            <PhotoViewerSheet
              groups={groups}
              activeIndex={activeIndex}
              cellStyle={sheetCellStyle}
              titleClassName={sheetTitleClassName}
              onSelect={handleSheetSelect}
            />
          ) : (
            <>
              {useContinuousTrack ? (
                <PhotoViewerMobileTrack
                  plates={plates}
                  activeIndex={activeIndex}
                  reduceMotion={reduceMotion}
                  allowZoom={allowZoom}
                  allowQuietMode={allowQuietMode}
                  zoom={zoom}
                  onZoomChange={setZoomForActive}
                  onSelectIndex={onChangeIndex}
                  onScrollProgressChange={setScrollProgress}
                  onToggleQuietMode={() => setQuietMode((prev) => !prev)}
                  onDismissGesture={() => void requestClose()}
                  onSlowPlateId={setSlowPlateId}
                />
              ) : (
                <PhotoViewerStage
                  plate={activePlate}
                  canPrev={activeIndex > 0}
                  canNext={activeIndex < lastIndex}
                  reduceMotion={reduceMotion}
                  transitionStyle={transitionStyle}
                  showEdgeArrows={showEdgeArrows}
                  allowZoom={allowZoom}
                  allowQuietMode={allowQuietMode}
                  quietMode={isQuietActive}
                  zoom={zoom}
                  onZoomChange={setZoomForActive}
                  onToggleQuietMode={() => setQuietMode((prev) => !prev)}
                  onStep={step}
                  onDismissGesture={() => void requestClose()}
                  onSlowPlateId={setSlowPlateId}
                />
              )}

              <footer
                className={styles.foot}
                onFocus={() => {
                  if (quietMode) setQuietMode(false);
                }}
              >
                {/* Mobile readable caption block (never truncated beside header actions) */}
                <div className={styles.mobileCaptionBlock}>
                  <p className={styles.mobileCaption}>{headerCaption}</p>
                  {activePlate.meta && (
                    <p className={styles.mobileMeta}>{activePlate.meta}</p>
                  )}
                </div>

                <div className={styles.footRow}>
                  <button
                    type="button"
                    className={btnClass}
                    aria-label={ariaLabels?.prev ?? "Previous photograph"}
                    disabled={activeIndex === 0}
                    onClick={() => step(-1)}
                  >
                    <span aria-hidden="true">←</span>
                    <span>{label("Previous")}</span>
                  </button>

                  {activePlate.meta ? (
                    <p className={styles.desktopMeta}>{activePlate.meta}</p>
                  ) : (
                    <span aria-hidden="true" />
                  )}

                  <button
                    type="button"
                    className={btnClass}
                    aria-label={ariaLabels?.next ?? "Next photograph"}
                    disabled={activeIndex === lastIndex}
                    onClick={() => step(1)}
                  >
                    <span>{label("Next")}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                {showProgressHairline && (
                  <div className={styles.progressTrack} aria-hidden="true">
                    <span
                      className={`${styles.progressFill} ${
                        useContinuousTrack && scrollProgress !== null
                          ? styles.progressLive
                          : ""
                      } ${isLoadingSlow ? styles.progressLoading : ""}`}
                      style={{
                        transform: `scaleX(${progressFraction})`,
                      }}
                    />
                  </div>
                )}
              </footer>
            </>
          )}
        </>
      )}
    </dialog>
  );
}
