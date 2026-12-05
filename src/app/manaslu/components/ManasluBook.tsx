"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLenis } from "@/components/common/SmoothScroll/SmoothScroll";
import {
  MANASLU_COVER_PLATE,
  MANASLU_DAYS,
  MANASLU_PLATES,
  type ManasluDay,
  type ManasluDayId,
  type ManasluPlate,
  type RailSegment,
} from "../story";
import { ElevationProfile } from "./ElevationProfile";
import { ManasluNavbar } from "./ManasluNavbar";
import { ManasluLightbox } from "./ManasluLightbox";
import styles from "../manaslu.module.scss";

interface PanelMeasure {
  left: number;
  width: number;
}

interface RailMetrics {
  maxTranslate: number;
  viewportWidth: number;
  dayPanelWidth: number;
  totalScrollPx: number;
  panels: Record<string, PanelMeasure>;
}

const DEFAULT_METRICS: RailMetrics = {
  maxTranslate: 24000,
  viewportWidth: 1440,
  dayPanelWidth: 330,
  totalScrollPx: 20000,
  panels: {},
};

const HYOGEN_EASE: [number, number, number, number] = [0.2, 1, 0.2, 1];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const PLATE_PANEL_KEYS: string[] = MANASLU_DAYS.flatMap((day) =>
  day.segments.flatMap((seg) =>
    seg.kind === "plate" ? [seg.id] : seg.plates.map(() => seg.id),
  ),
);

const DAY_FIRST_PANEL: Record<ManasluDayId, string> = Object.fromEntries(
  MANASLU_DAYS.map((day) => [day.id, day.segments[0]?.id ?? day.id]),
) as Record<ManasluDayId, string>;

function RollLabel({ text }: { text: string }) {
  return (
    <span className={styles.rollClip}>
      <span className={styles.rollText}>{text}</span>
      <span className={styles.rollClone} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

function DiagonalArrow() {
  return (
    <span className={styles.diagArrow} aria-hidden="true">
      <svg
        className={styles.diagArrowPrimary}
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path
          d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <svg
        className={styles.diagArrowClone}
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path
          d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    </span>
  );
}

function ManasluCursor({
  enabled,
}: {
  enabled: boolean;
}) {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springX = useSpring(mouseX, { stiffness: 460, damping: 42, mass: 0.45 });
  const springY = useSpring(mouseY, { stiffness: 460, damping: 42, mass: 0.45 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    let active = false;
    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      const next = Boolean(target?.closest('[data-cursor="view"]'));
      if (next !== active) {
        active = next;
        setVisible(next);
      }
    };

    const onLeave = () => {
      active = false;
      setVisible(false);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className={styles.customCursor}
      style={{
        x: springX,
        y: springY,
      }}
      animate={{
        scale: visible ? 1 : 0,
        opacity: visible ? 1 : 0,
      }}
      transition={{ duration: 0.24, ease: HYOGEN_EASE }}
    >
      <span className={styles.customCursorLabel}>View</span>
    </motion.div>
  );
}

function StickyDayPanel({
  panelRef,
  day,
  days,
  visible,
  mobileOpen,
  onCloseMobile,
  onSelectDay,
  reduceMotion,
}: {
  panelRef: React.RefObject<HTMLElement | null>;
  day: ManasluDay;
  days: ManasluDay[];
  visible: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectDay: (id: ManasluDayId) => void;
  reduceMotion: boolean;
}) {
  const formattedTitle = day.title.replace(" → ", "\u00A0→ ");

  return (
    <aside
      id="manaslu-day-drawer"
      ref={panelRef}
      aria-label={`${day.dayLabel}: ${day.title}`}
      aria-hidden={!visible}
      className={`${styles.stickyDayPanel} ${visible ? styles.stickyDayPanelVisible : ""} ${
        mobileOpen ? styles.stickyDayPanelMobileOpen : ""
      }`}
    >
      <div className={styles.stickyDayScroll}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={day.id}
            className={styles.stickyDayContent}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: HYOGEN_EASE }}
          >
            <header className={styles.dayHeader}>
              <div className={styles.dayTopRow}>
                <div className={styles.dayIndexPair}>
                  <span className={styles.dayIndexNum}>
                    {String(day.dayNumber).padStart(2, "0")}
                  </span>
                  <span className={styles.dayTotalCount}>/ 10</span>
                </div>

                <div className={styles.dayTopRight}>
                  <span className={styles.dayDate}>{day.date}</span>
                  <button
                    type="button"
                    className={styles.mobileCollapseBtn}
                    onClick={onCloseMobile}
                    aria-label="Close day notes"
                  >
                    <span>Close</span>
                    <ChevronDown
                      size={13}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <h2 className={styles.dayTitle}>{formattedTitle}</h2>

              <div className={styles.dayElevBlock}>
                <span className={styles.dayElevEyebrow}>Elevation</span>
                <p className={styles.dayElevLine}>
                  <span className={styles.dayElevRange}>
                    {day.elevationLabel}
                  </span>
                  <span className={styles.dayElevDelta}>
                    {day.elevationDelta}
                  </span>
                </p>
              </div>
            </header>

            <dl className={styles.dayFieldList}>
              <div className={styles.dayFieldItem}>
                <dt className={styles.dayFieldLabel}>Via</dt>
                <dd
                  className={`${styles.dayFieldValue} ${styles.dayFieldValueStrong}`}
                >
                  {day.via}
                </dd>
              </div>
              <div className={styles.dayFieldItem}>
                <dt className={styles.dayFieldLabel}>Climate Zone</dt>
                <dd
                  className={`${styles.dayFieldValue} ${styles.dayFieldValueStrong}`}
                >
                  {day.climateZone}
                </dd>
              </div>
              <div className={styles.dayFieldItem}>
                <dt className={styles.dayFieldLabel}>Terrain</dt>
                <dd className={styles.dayFieldValue}>{day.landscape}</dd>
              </div>
              <div className={styles.dayFieldItem}>
                <dt className={styles.dayFieldLabel}>Human</dt>
                <dd className={styles.dayFieldValue}>{day.human}</dd>
              </div>
            </dl>

            <div
              className={styles.mobileDrawerDays}
              role="group"
              aria-label="Jump to day"
            >
              {days.map((item) => {
                const isActive = item.id === day.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`${item.dayLabel}: ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`${styles.mobileDrawerDayBtn} ${
                      isActive ? styles.mobileDrawerDayBtnActive : ""
                    }`}
                    onClick={() => onSelectDay(item.id)}
                  >
                    {item.shortCode}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );
}

function RailPlatePanel({
  panelKey,
  plate,
  onOpen,
  onFocusPanel,
}: {
  panelKey: string;
  plate: ManasluPlate;
  onOpen: (index: number) => void;
  onFocusPanel: (key: string) => void;
}) {
  return (
    <figure
      data-rail-panel={panelKey}
      className={`${styles.railPanel} ${styles.railPlatePanel}`}
      style={{ "--plate-ratio": plate.ratio } as CSSProperties}
    >
      <button
        type="button"
        data-cursor="view"
        aria-haspopup="dialog"
        aria-label={`Open plate ${plate.frameCode}: ${plate.location}`}
        className={styles.plateBtn}
        onClick={() => onOpen(plate.index)}
        onFocus={() => onFocusPanel(panelKey)}
      >
        <span className={styles.plateFrameStage}>
          <span className={styles.plateMedia}>
            <Image
              src={plate.src}
              alt={plate.alt}
              fill
              loading="lazy"
              sizes="(min-width: 768px) 78vw, 100vw"
              className={styles.plateImg}
            />
          </span>
        </span>

        <span className={styles.plateFoot}>
          <span className={styles.plateMeta}>
            <span className={styles.plateLocation}>{plate.location}</span>
            <span className={styles.plateSep} aria-hidden="true">
              —
            </span>
            <span className={styles.plateSub}>{plate.caption}</span>
          </span>
          <DiagonalArrow />
        </span>
      </button>
    </figure>
  );
}

function StackedDiptychPanel({
  segment,
  onOpen,
  onFocusPanel,
}: {
  segment: RailSegment;
  onOpen: (index: number) => void;
  onFocusPanel: (key: string) => void;
}) {
  const [topPlate, bottomPlate] = segment.plates;
  if (!topPlate || !bottomPlate) return null;

  return (
    <div
      data-rail-panel={segment.id}
      className={`${styles.railPanel} ${styles.railStackPanel}`}
    >
      {[topPlate, bottomPlate].map((plate) => (
        <figure key={plate.id} className={styles.railStackItem}>
          <button
            type="button"
            data-cursor="view"
            aria-haspopup="dialog"
            aria-label={`Open plate ${plate.frameCode}: ${plate.location}`}
            className={styles.stackPlateBtn}
            onClick={() => onOpen(plate.index)}
            onFocus={() => onFocusPanel(segment.id)}
          >
            <span className={styles.stackMedia}>
              <Image
                src={plate.src}
                alt={plate.alt}
                fill
                loading="lazy"
                sizes="(min-width: 768px) 44vw, 100vw"
                className={styles.plateImg}
              />
            </span>
            <span className={styles.stackFoot}>
              <span className={styles.stackLocation}>{plate.location}</span>
              <DiagonalArrow />
            </span>
          </button>
        </figure>
      ))}
    </div>
  );
}

export function ManasluBook() {
  const { lenis } = useLenis();
  const reduceMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyPanelRef = useRef<HTMLElement>(null);

  const [isDesktopHorizontal, setIsDesktopHorizontal] = useState(false);
  const [metrics, setMetrics] = useState<RailMetrics>(DEFAULT_METRICS);
  const [sectionHeight, setSectionHeight] = useState<number | undefined>(
    undefined,
  );
  const [activeDayId, setActiveDayId] = useState<ManasluDayId>("day-01");
  const [activePlateNum, setActivePlateNum] = useState(1);
  const [pastCover, setPastCover] = useState(false);
  const [inDays, setInDays] = useState(false);
  const [mobileNotesOpen, setMobileNotesOpen] = useState(false);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(
    null,
  );
  const [isSheetMode, setIsSheetMode] = useState(false);

  const showMobileDrawer = inDays && mobileNotesOpen;

  useEffect(() => {
    document.documentElement.classList.add("manaslu-scroll");
    return () => {
      document.body.style.backgroundColor = "";
      document.documentElement.classList.remove("manaslu-scroll");
    };
  }, []);

  useEffect(() => {
    document.body.style.backgroundColor = pastCover ? "#ffffff" : "#000000";
  }, [pastCover]);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const desktopMode = vw >= 768 && !reduceMotion;
      setIsDesktopHorizontal(desktopMode);

      const track = trackRef.current;
      const viewport = viewportRef.current;
      if (!track || !viewport) return;

      const viewportWidth = viewport.clientWidth || vw;
      const dayPanelWidth =
        vw >= 768
          ? Math.round(
              stickyPanelRef.current?.offsetWidth ||
                Math.min(376, Math.max(300, vw * 0.25)),
            )
          : 0;
      const maxTranslate = Math.max(1, track.scrollWidth - viewportWidth);
      const totalScrollPx = Math.round(maxTranslate * 0.85);

      const panels: Record<string, PanelMeasure> = {};
      track.querySelectorAll<HTMLElement>("[data-rail-panel]").forEach((el) => {
        const key = el.dataset.railPanel;
        if (!key) return;
        panels[key] = { left: el.offsetLeft, width: el.offsetWidth };
      });

      setMetrics({
        maxTranslate,
        viewportWidth,
        dayPanelWidth,
        totalScrollPx,
        panels,
      });

      if (desktopMode) {
        setSectionHeight(Math.round(vh + totalScrollPx));
      } else {
        setSectionHeight(undefined);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener("resize", measure);
    const settleTimer = window.setTimeout(measure, 180);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.clearTimeout(settleTimer);
    };
  }, [reduceMotion]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Strictly linear 1:1 horizontal translation — zero parallax scroll.
  const trackX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -metrics.maxTranslate],
  );
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  const updateActiveFromX = useCallback(
    (scrollX: number) => {
      const prologueLeft =
        metrics.panels["prologue"]?.left ?? metrics.viewportWidth * 0.65;
      setPastCover((prev) => {
        const next = scrollX > prologueLeft * 0.42;
        return prev === next ? prev : next;
      });

      const firstDayKey = DAY_FIRST_PANEL["day-01"];
      const firstDayLeft =
        metrics.panels[firstDayKey]?.left ?? metrics.viewportWidth * 1.5;
      const colophonLeft = metrics.panels["colophon"]?.left ?? Infinity;

      const dayEntryThreshold =
        metrics.dayPanelWidth > 0
          ? firstDayLeft - metrics.dayPanelWidth - 16
          : firstDayLeft - metrics.viewportWidth * 0.35;
      const colophonHideThreshold =
        metrics.dayPanelWidth > 0
          ? colophonLeft - metrics.dayPanelWidth * 0.35
          : colophonLeft - metrics.viewportWidth * 0.45;
      const showDayPanel =
        scrollX >= dayEntryThreshold && scrollX < colophonHideThreshold;
      setInDays((prev) => (prev === showDayPanel ? prev : showDayPanel));

      const readingEdgeX =
        metrics.dayPanelWidth > 0
          ? scrollX + metrics.dayPanelWidth + 120
          : scrollX + metrics.viewportWidth * 0.42;

      let currentDay: ManasluDayId = "day-01";
      for (const day of MANASLU_DAYS) {
        const p = metrics.panels[DAY_FIRST_PANEL[day.id]];
        if (p && readingEdgeX >= p.left) {
          currentDay = day.id;
        }
      }
      setActiveDayId((prev) => (prev === currentDay ? prev : currentDay));

      const plateAnchorX =
        metrics.dayPanelWidth > 0 ? scrollX + metrics.dayPanelWidth : scrollX;
      let closestPlate = 1;
      let minDist = Infinity;
      PLATE_PANEL_KEYS.forEach((key, idx) => {
        const p = metrics.panels[key];
        if (!p) return;
        const dist = Math.abs(p.left - plateAnchorX);
        if (dist < minDist) {
          minDist = dist;
          closestPlate = idx + 1;
        }
      });
      setActivePlateNum((prev) =>
        prev === closestPlate ? prev : closestPlate,
      );
    },
    [metrics],
  );

  useEffect(() => {
    if (!isDesktopHorizontal) return;
    const sync = (latest: number) => {
      updateActiveFromX(clamp01(latest) * metrics.maxTranslate);
    };
    sync(scrollYProgress.get());
    return scrollYProgress.on("change", sync);
  }, [
    isDesktopHorizontal,
    metrics.maxTranslate,
    scrollYProgress,
    updateActiveFromX,
  ]);

  useEffect(() => {
    if (isDesktopHorizontal) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleNativeScroll = () => {
      updateActiveFromX(viewport.scrollLeft);
    };

    handleNativeScroll();
    viewport.addEventListener("scroll", handleNativeScroll, { passive: true });
    return () => viewport.removeEventListener("scroll", handleNativeScroll);
  }, [isDesktopHorizontal, updateActiveFromX]);

  const scrollToPanel = useCallback(
    (key: string, instant = false) => {
      const resolvedKey =
        key in DAY_FIRST_PANEL ? DAY_FIRST_PANEL[key as ManasluDayId] : key;
      const panel = metrics.panels[resolvedKey];
      const isLeadPanel =
        resolvedKey === "cover" ||
        resolvedKey === "prologue" ||
        resolvedKey === "colophon";
      const leftOffset = isLeadPanel ? 0 : metrics.dayPanelWidth;
      const targetLeft = panel
        ? Math.min(metrics.maxTranslate, Math.max(0, panel.left - leftOffset))
        : 0;

      if (!isDesktopHorizontal) {
        const viewport = viewportRef.current;
        if (!viewport) return;
        viewport.scrollTo({
          left: targetLeft,
          behavior: instant || reduceMotion ? "auto" : "smooth",
        });
        return;
      }

      const section = sectionRef.current;
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const targetProgress =
        resolvedKey === "cover"
          ? 0
          : clamp01(targetLeft / metrics.maxTranslate);
      const targetY = top + scrollable * targetProgress;

      if (lenis) {
        lenis.scrollTo(
          targetY,
          instant ? { immediate: true } : { duration: 0.9 },
        );
      } else {
        window.scrollTo({
          top: targetY,
          behavior: instant ? "auto" : "smooth",
        });
      }
    },
    [isDesktopHorizontal, lenis, metrics, reduceMotion],
  );

  const stepPanels = useCallback(
    (direction: -1 | 1) => {
      const uniqueKeys: string[] = [];
      for (const k of PLATE_PANEL_KEYS) {
        if (uniqueKeys.at(-1) !== k) uniqueKeys.push(k);
      }
      const currentKey = PLATE_PANEL_KEYS[Math.max(0, activePlateNum - 1)];
      const currentPos = Math.max(0, uniqueKeys.indexOf(currentKey));
      const nextPos = Math.min(
        uniqueKeys.length - 1,
        Math.max(0, currentPos + direction),
      );
      scrollToPanel(uniqueKeys[nextPos]);
    },
    [activePlateNum, scrollToPanel],
  );

  useEffect(() => {
    if (!isDesktopHorizontal) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      if (activeLightboxIndex !== null) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.deltaX === 0) return;

      e.preventDefault();
      const nextY = window.scrollY + e.deltaX * 1.15;
      if (lenis) {
        lenis.scrollTo(nextY, { immediate: true });
      } else {
        window.scrollBy(0, e.deltaX * 1.15);
      }
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, [activeLightboxIndex, isDesktopHorizontal, lenis]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIndex !== null) return;
      if (e.key === "Escape" && mobileNotesOpen) {
        setMobileNotesOpen(false);
        return;
      }
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      ) {
        return;
      }
      e.preventDefault();
      stepPanels(e.key === "ArrowRight" ? 1 : -1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLightboxIndex, mobileNotesOpen, stepPanels]);

  const openedLightboxIndexRef = useRef<number | null>(null);

  const openPlate = useCallback((index: number) => {
    setMobileNotesOpen(false);
    openedLightboxIndexRef.current = index;
    setIsSheetMode(false);
    setActiveLightboxIndex(index);
  }, []);

  const closeViewer = useCallback(
    (finalIndex: number | null) => {
      const openedAt = openedLightboxIndexRef.current;
      openedLightboxIndexRef.current = null;
      setActiveLightboxIndex(null);
      setIsSheetMode(false);

      if (finalIndex !== null && openedAt !== null && finalIndex !== openedAt) {
        const targetKey = PLATE_PANEL_KEYS[finalIndex];
        if (targetKey) {
          window.requestAnimationFrame(() => {
            scrollToPanel(targetKey, true);
          });
        }
      }
    },
    [scrollToPanel],
  );

  const activeDay =
    MANASLU_DAYS.find((d) => d.id === activeDayId) ?? MANASLU_DAYS[0];

  return (
    <main
      className={styles.page}
      data-polarity={pastCover ? "light" : "dark"}
    >
      <ManasluCursor enabled={!reduceMotion && activeLightboxIndex === null} />

      <ManasluNavbar pastCover={pastCover} />

      <section
        ref={sectionRef}
        id="manaslu-book"
        aria-label="Manaslu horizontal photobook"
        className={`${styles.bookSection} ${
          isDesktopHorizontal
            ? styles.bookSectionDesktop
            : styles.bookSectionNative
        }`}
        style={sectionHeight ? { height: `${sectionHeight}px` } : undefined}
      >
        <div
          className={styles.bookViewportShell}
          style={{ "--vp-w": `${metrics.viewportWidth}px` } as CSSProperties}
        >
          {showMobileDrawer && (
            <button
              type="button"
              className={styles.mobileDrawerScrim}
              aria-label="Close day notes"
              onClick={() => setMobileNotesOpen(false)}
            />
          )}

          <StickyDayPanel
            panelRef={stickyPanelRef}
            day={activeDay}
            days={MANASLU_DAYS}
            visible={inDays}
            mobileOpen={showMobileDrawer}
            onCloseMobile={() => setMobileNotesOpen(false)}
            onSelectDay={(id) => {
              setMobileNotesOpen(false);
              scrollToPanel(id);
            }}
            reduceMotion={reduceMotion}
          />

          <div
            ref={viewportRef}
            className={`${styles.bookScroller} ${
              isDesktopHorizontal
                ? styles.bookScrollerSticky
                : styles.bookScrollerNative
            }`}
          >
            <motion.div
              ref={trackRef}
              className={styles.railTrack}
              style={isDesktopHorizontal ? { x: trackX } : undefined}
            >
              {/* ── COVER (HYOGEN ASYMMETRIC PURE BLACK OPENING) ── */}
              <section
                id="cover"
                data-rail-panel="cover"
                aria-label="Manaslu cover"
                className={`${styles.railPanel} ${styles.railHeroPanel}`}
              >
                <div className={styles.heroGrid}>
                  <div className={styles.heroLeftCol}>
                    <motion.div
                      className={styles.heroTopMeta}
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.7,
                        delay: 0.12,
                        ease: HYOGEN_EASE,
                      }}
                    >
                      <span className={styles.heroSeriesIndex}>01 — 10</span>
                      <span className={styles.heroSeriesRegion}>
                        Gorkha &amp; Manang, Nepal
                      </span>
                    </motion.div>

                    <div className={styles.heroTitleBlock}>
                      <motion.h1
                        className={styles.heroTitle}
                        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.85,
                          delay: 0.16,
                          ease: HYOGEN_EASE,
                        }}
                      >
                        Manaslu
                      </motion.h1>

                      <motion.div
                        className={styles.heroRuleRow}
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          duration: 0.8,
                          delay: 0.34,
                          ease: HYOGEN_EASE,
                        }}
                      >
                        <p className={styles.heroSubtitle}>
                          Machha Khola to Dharapani · 930–5,106 m · Oct 2024
                        </p>
                      </motion.div>
                    </div>
                  </div>

                  <div className={styles.heroRightCol}>
                    <motion.div
                      className={styles.heroImageFrame}
                      initial={
                        reduceMotion
                          ? false
                          : { clipPath: "inset(0% 0% 100% 0%)" }
                      }
                      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                      transition={{ duration: 0.95, ease: HYOGEN_EASE }}
                    >
                      <Image
                        src={MANASLU_COVER_PLATE.src}
                        alt={MANASLU_COVER_PLATE.alt}
                        fill
                        priority
                        fetchPriority="high"
                        sizes="(min-width: 768px) 64vw, 100vw"
                        className={styles.heroImage}
                      />
                    </motion.div>

                    <button
                      type="button"
                      className={styles.heroCircleBtn}
                      aria-label="Enter Manaslu route and photographs"
                      onClick={() => scrollToPanel("prologue")}
                    >
                      <svg
                        className={styles.heroCircleSvg}
                        viewBox="0 0 72 72"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          cx="36"
                          cy="36"
                          r="34"
                          stroke="rgba(255, 255, 255, 0.24)"
                          strokeWidth="1"
                        />
                        <circle
                          className={styles.heroCircleStroke}
                          cx="36"
                          cy="36"
                          r="34"
                          stroke="#ffffff"
                          strokeWidth="1"
                        />
                      </svg>
                      <span className={styles.heroCircleArrow} aria-hidden="true">
                        <svg
                          width="20"
                          height="12"
                          viewBox="0 0 20 12"
                          fill="none"
                        >
                          <path
                            d="M1 6H18.5M18.5 6L13.5 1M18.5 6L13.5 11"
                            stroke="currentColor"
                            strokeWidth="1.1"
                          />
                        </svg>
                      </span>
                    </button>
                  </div>
                </div>
              </section>

              {/* ── PROLOGUE: ROUTE & ELEVATION (LIGHT EXHIBITION GROUND) ── */}
              <section
                id="prologue"
                data-rail-panel="prologue"
                aria-label="Route and elevation"
                className={`${styles.railPanel} ${styles.railProloguePanel}`}
              >
                <ElevationProfile
                  days={MANASLU_DAYS}
                  activeDayId={activeDayId}
                  onSelectDay={(id) => scrollToPanel(id)}
                  onFocusPrologue={() => scrollToPanel("prologue")}
                />
              </section>

              {/* ── TEN DAYS (HYOGEN WHITE GALLERY COLUMNS, 1PX DIVIDERS) ── */}
              {MANASLU_DAYS.map((day, dayIdx) => (
                <div key={day.id} id={day.id} className={styles.dayGroup}>
                  {dayIdx > 0 && (
                    <div className={styles.dayDivider} aria-hidden="true" />
                  )}

                  {day.segments.map((segment) => {
                    if (segment.kind === "stack") {
                      return (
                        <StackedDiptychPanel
                          key={segment.id}
                          segment={segment}
                          onOpen={openPlate}
                          onFocusPanel={scrollToPanel}
                        />
                      );
                    }

                    const plate = segment.plates[0];
                    if (!plate) return null;
                    return (
                      <RailPlatePanel
                        key={segment.id}
                        panelKey={segment.id}
                        plate={plate}
                        onOpen={openPlate}
                        onFocusPanel={scrollToPanel}
                      />
                    );
                  })}
                </div>
              ))}

              {/* ── COLOPHON ── */}
              <footer
                id="colophon"
                data-rail-panel="colophon"
                className={`${styles.railPanel} ${styles.railColophonPanel}`}
              >
                <div className={styles.colophonTop}>
                  <span className={styles.colophonEyebrow}>Colophon</span>
                  <h2 className={styles.colophonTitle}>Manaslu</h2>
                  <p className={styles.colophonSpec}>
                    Gorkha &amp; Manang, Nepal
                    <br />
                    13–22 October 2024
                    <br />
                    Sony α7R III, 24–105mm · {MANASLU_PLATES.length} plates
                  </p>
                </div>

                <div className={styles.colophonLinks}>
                  <Link
                    href="/gallery"
                    className={`${styles.colophonLink} ${styles.rollTrigger}`}
                  >
                    <span aria-hidden="true">←</span>
                    <RollLabel text="Back to gallery" />
                  </Link>
                  <Link
                    href="/pantai-timor"
                    className={`${styles.colophonLink} ${styles.rollTrigger}`}
                  >
                    <RollLabel text="Pantai Timor" />
                    <DiagonalArrow />
                  </Link>
                  <button
                    type="button"
                    className={`${styles.colophonLink} ${styles.rollTrigger}`}
                    onClick={() => scrollToPanel("cover")}
                  >
                    <RollLabel text="Back to cover" />
                    <span aria-hidden="true">↑</span>
                  </button>
                </div>
              </footer>
            </motion.div>
          </div>

          {/* ── BOTTOM RUNNING FOLIO BAR (LIGHT GALLERY CHROME) ── */}
          <nav
            aria-label="Manaslu day navigation"
            className={`${styles.folioBar} ${pastCover ? styles.folioBarVisible : ""}`}
          >
            <div className={styles.folioProgressTrack} aria-hidden="true">
              <motion.span
                className={styles.folioProgressFill}
                style={
                  isDesktopHorizontal
                    ? { scaleX: progressScaleX }
                    : { scaleX: activePlateNum / MANASLU_PLATES.length }
                }
              />
            </div>

            {inDays ? (
              <button
                type="button"
                className={styles.folioMobileTrigger}
                aria-expanded={showMobileDrawer}
                aria-controls="manaslu-day-drawer"
                aria-label={
                  showMobileDrawer
                    ? `Close ${activeDay.dayLabel} notes`
                    : `${activeDay.dayLabel}: ${activeDay.title}. Open notes`
                }
                onClick={() => setMobileNotesOpen((prev) => !prev)}
              >
                <span className={styles.folioMobileIndex}>
                  {String(activeDay.dayNumber).padStart(2, "0")}
                </span>
                <span className={styles.folioMobileTitle}>
                  {activeDay.title}
                </span>
                <ChevronUp
                  size={13}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className={`${styles.folioMobileChevron} ${
                    showMobileDrawer ? styles.folioMobileChevronOpen : ""
                  }`}
                />
              </button>
            ) : (
              <span className={styles.folioMobileSpacer} aria-hidden="true" />
            )}

            <div className={styles.folioDays}>
              {MANASLU_DAYS.map((day) => {
                const isActive = day.id === activeDayId;
                return (
                  <button
                    key={day.id}
                    type="button"
                    aria-label={`${day.dayLabel}: ${day.title}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`${styles.folioDayBtn} ${isActive ? styles.folioDayBtnActive : ""}`}
                    onClick={() => scrollToPanel(day.id)}
                  >
                    {day.shortCode}
                  </button>
                );
              })}
            </div>

            <div className={styles.folioControls}>
              <button
                type="button"
                className={styles.folioStepBtn}
                aria-label="Previous plate"
                disabled={activePlateNum <= 1}
                onClick={() => stepPanels(-1)}
              >
                ←
              </button>
              <span className={styles.folioCount}>
                {String(activePlateNum).padStart(2, "0")} /{" "}
                {MANASLU_PLATES.length}
              </span>
              <button
                type="button"
                className={styles.folioStepBtn}
                aria-label="Next plate"
                disabled={activePlateNum >= MANASLU_PLATES.length}
                onClick={() => stepPanels(1)}
              >
                →
              </button>
            </div>
          </nav>
        </div>
      </section>

      <ManasluLightbox
        activeIndex={activeLightboxIndex}
        isSheetMode={isSheetMode}
        onChangeIndex={setActiveLightboxIndex}
        onToggleSheet={setIsSheetMode}
        onClose={closeViewer}
      />
    </main>
  );
}
