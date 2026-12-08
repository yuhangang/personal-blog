"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Noto_Serif_Devanagari } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLenis } from "@/components/common/SmoothScroll/SmoothScroll";
import { RevealImage } from "@/components/common/RevealImage/RevealImage";
import {
  useRailImagePreload,
  warmImage,
  type RailPreloadItem,
} from "@/lib/imagePreload";
import {
  MANASLU_COPY,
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

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600"],
  variable: "--font-devanagari",
  display: "swap",
});

const HYOGEN_EASE: [number, number, number, number] = [0.2, 1, 0.2, 1];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const emptySubscribe = () => () => {};
function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function panelVisibilityRange(
  metrics: RailMetrics,
  key: string,
  fallback: [number, number] = [0, 1],
): [number, number] {
  const panel = metrics.panels[key];
  if (!panel || metrics.maxTranslate <= 1) return fallback;
  const start = (panel.left - metrics.viewportWidth) / metrics.maxTranslate;
  const end =
    (panel.left + panel.width - metrics.dayPanelWidth) / metrics.maxTranslate;
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start + 0.001) {
    return fallback;
  }
  return [start, end];
}

function panelStickyExitRange(
  metrics: RailMetrics,
  key: string,
): [number, number] {
  const panel = metrics.panels[key];
  if (!panel || metrics.maxTranslate <= 1 || metrics.dayPanelWidth <= 0) {
    return [1, 1.01];
  }
  const fadeStart =
    (panel.left - metrics.dayPanelWidth + 12) / metrics.maxTranslate;
  const fadeEnd =
    (panel.left - metrics.dayPanelWidth + 68) / metrics.maxTranslate;
  if (
    !Number.isFinite(fadeStart) ||
    !Number.isFinite(fadeEnd) ||
    fadeEnd <= fadeStart + 0.0005
  ) {
    return [1, 1.01];
  }
  return [fadeStart, fadeEnd];
}

const PLATE_PANEL_KEYS: string[] = MANASLU_DAYS.flatMap((day) =>
  day.segments.flatMap((seg) =>
    seg.kind === "plate" ? [seg.id] : seg.plates.map(() => seg.id),
  ),
);

const DAY_FIRST_PANEL: Record<ManasluDayId, string> = Object.fromEntries(
  MANASLU_DAYS.map((day) => [day.id, day.segments[0]?.id ?? day.id]),
) as Record<ManasluDayId, string>;

const MANASLU_SEGMENT_SIZES: Record<RailSegment["kind"], string> = {
  plate: "(min-width: 768px) 78vw, 100vw",
  stack: "(min-width: 768px) 44vw, 100vw",
};

const MANASLU_RAIL_PRELOAD_ITEMS: RailPreloadItem[] = MANASLU_DAYS.flatMap(
  (day) =>
    day.segments.flatMap((seg) =>
      seg.plates.map((plate) => ({
        src: plate.src,
        sizes: MANASLU_SEGMENT_SIZES[seg.kind],
      })),
    ),
);

function warmManasluDay(dayId: ManasluDayId) {
  const day = MANASLU_DAYS.find((d) => d.id === dayId);
  if (!day) return;
  let warmed = 0;
  for (const seg of day.segments) {
    const sizes = MANASLU_SEGMENT_SIZES[seg.kind];
    for (const plate of seg.plates) {
      warmImage(plate.src, sizes, { priority: "low" });
      warmed++;
      if (warmed >= 2) return;
    }
  }
}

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
  const mounted = useHasMounted();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!mounted || !enabled) return;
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
  }, [mounted, enabled, mouseX, mouseY]);

  if (!mounted || !enabled) return null;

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
      <span className={styles.customCursorLabel}>
        {MANASLU_COPY.ui.cursorLabel}
      </span>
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
                  <span className={styles.dayTotalCount}>
                    {MANASLU_COPY.ui.dayTotal}
                  </span>
                </div>

                <div className={styles.dayTopRight}>
                  <span className={styles.dayDate}>{day.date}</span>
                  <button
                    type="button"
                    className={styles.mobileCollapseBtn}
                    onClick={onCloseMobile}
                    aria-label={MANASLU_COPY.ui.closeNotesAriaLabel}
                  >
                    <span>{MANASLU_COPY.ui.closeLabel}</span>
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
                <span className={styles.dayElevEyebrow}>
                  {MANASLU_COPY.ui.fieldLabels.elevation}
                </span>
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

            <div className={styles.dayFieldList}>
              <div className={styles.dayFieldItem}>
                <span className={styles.dayFieldLabel}>
                  {MANASLU_COPY.ui.fieldLabels.via}
                </span>
                <p
                  className={`${styles.dayFieldValue} ${styles.dayFieldValueStrong}`}
                >
                  {day.via}
                </p>
              </div>
              <p className={styles.dayNote}>{day.note}</p>
            </div>

            <div
              className={styles.mobileDrawerDays}
              role="group"
              aria-label={MANASLU_COPY.ui.jumpToDayAriaLabel}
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

function DayDivider({
  day,
  metrics,
  scrollYProgress,
  parallaxEnabled,
}: {
  day: ManasluDay;
  metrics: RailMetrics;
  scrollYProgress: MotionValue<number>;
  parallaxEnabled: boolean;
}) {
  const firstKey = day.segments[0]?.id ?? day.id;
  const [start, end] = panelVisibilityRange(metrics, firstKey);
  const labelY = useTransform(scrollYProgress, [start, end], [-26, 26]);

  return (
    <div className={styles.dayDivider} aria-hidden="true">
      <motion.span
        className={styles.dayDividerLabel}
        style={parallaxEnabled ? { y: labelY } : undefined}
      >
        {day.shortCode}
      </motion.span>
    </div>
  );
}

function RailPlatePanel({
  panelKey,
  plate,
  metrics,
  scrollYProgress,
  parallaxEnabled,
  onOpen,
  onFocusPanel,
}: {
  panelKey: string;
  plate: ManasluPlate;
  metrics: RailMetrics;
  scrollYProgress: MotionValue<number>;
  parallaxEnabled: boolean;
  onOpen: (index: number) => void;
  onFocusPanel: (key: string) => void;
}) {
  const [start, end] = panelVisibilityRange(metrics, panelKey);
  const [exitStart, exitEnd] = panelStickyExitRange(metrics, panelKey);
  const imgX = useTransform(scrollYProgress, [start, end], ["-4.5%", "4.5%"]);
  const footX = useTransform(scrollYProgress, [start, end], [16, -12]);
  const footOpacity = useTransform(scrollYProgress, [exitStart, exitEnd], [1, 0]);

  return (
    <figure
      data-rail-panel={panelKey}
      className={`${styles.railPanel} ${styles.railPlatePanel}`}
      style={{ "--plate-ratio": plate.ratio } as CSSProperties}
    >
      <button
        type="button"
        data-cursor="view"
        data-plate-index={plate.index}
        aria-haspopup="dialog"
        aria-label={`Open plate ${plate.frameCode}: ${plate.location}`}
        className={styles.plateBtn}
        onClick={() => onOpen(plate.index)}
        onPointerEnter={() => warmImage(plate.src, "100vw", { priority: "low" })}
        onFocus={() => {
          warmImage(plate.src, "100vw", { priority: "low" });
          onFocusPanel(panelKey);
        }}
      >
        <span className={styles.plateFrameStage}>
          <span className={styles.plateMedia}>
            <motion.span
              className={styles.plateParallaxInner}
              style={parallaxEnabled ? { x: imgX, scale: 1.1 } : undefined}
            >
              <RevealImage
                src={plate.src}
                alt={plate.alt}
                fill
                loading="lazy"
                sizes={MANASLU_SEGMENT_SIZES.plate}
                className={styles.plateImg}
              />
            </motion.span>
          </span>
        </span>

        <motion.span
          className={styles.plateFoot}
          style={
            parallaxEnabled ? { x: footX, opacity: footOpacity } : undefined
          }
        >
          <span className={styles.plateMeta}>
            <span className={styles.plateLocation}>{plate.location}</span>
            <span className={styles.plateSep} aria-hidden="true">
              —
            </span>
            <span className={styles.plateSub}>{plate.caption}</span>
          </span>
          <DiagonalArrow />
        </motion.span>
      </button>
    </figure>
  );
}

function StackedDiptychPanel({
  segment,
  metrics,
  scrollYProgress,
  parallaxEnabled,
  onOpen,
  onFocusPanel,
}: {
  segment: RailSegment;
  metrics: RailMetrics;
  scrollYProgress: MotionValue<number>;
  parallaxEnabled: boolean;
  onOpen: (index: number) => void;
  onFocusPanel: (key: string) => void;
}) {
  const [topPlate, bottomPlate] = segment.plates;
  const [start, end] = panelVisibilityRange(metrics, segment.id);
  const [exitStart, exitEnd] = panelStickyExitRange(metrics, segment.id);
  const topImgX = useTransform(scrollYProgress, [start, end], ["-5%", "5%"]);
  const bottomImgX = useTransform(
    scrollYProgress,
    [start, end],
    ["4.2%", "-4.2%"],
  );
  const footOpacity = useTransform(scrollYProgress, [exitStart, exitEnd], [1, 0]);

  if (!topPlate || !bottomPlate) return null;

  const stackItems = [
    { plate: topPlate, x: topImgX, scale: 1.11 },
    { plate: bottomPlate, x: bottomImgX, scale: 1.1 },
  ];

  return (
    <div
      data-rail-panel={segment.id}
      className={`${styles.railPanel} ${styles.railStackPanel}`}
    >
      {stackItems.map(({ plate, x, scale }) => (
        <figure key={plate.id} className={styles.railStackItem}>
          <button
            type="button"
            data-cursor="view"
            data-plate-index={plate.index}
            aria-haspopup="dialog"
            aria-label={`Open plate ${plate.frameCode}: ${plate.location}`}
            className={styles.stackPlateBtn}
            onClick={() => onOpen(plate.index)}
            onPointerEnter={() =>
              warmImage(plate.src, "100vw", { priority: "low" })
            }
            onFocus={() => {
              warmImage(plate.src, "100vw", { priority: "low" });
              onFocusPanel(segment.id);
            }}
          >
            <span className={styles.stackMedia}>
              <motion.span
                className={styles.plateParallaxInner}
                style={parallaxEnabled ? { x, scale } : undefined}
              >
                <RevealImage
                  src={plate.src}
                  alt={plate.alt}
                  fill
                  loading="lazy"
                  sizes={MANASLU_SEGMENT_SIZES.stack}
                  className={styles.plateImg}
                />
              </motion.span>
            </span>
            <motion.span
              className={styles.stackFoot}
              style={parallaxEnabled ? { opacity: footOpacity } : undefined}
            >
              <span className={styles.stackLocation}>{plate.location}</span>
              <DiagonalArrow />
            </motion.span>
          </button>
        </figure>
      ))}
    </div>
  );
}

export function ManasluBook() {
  const { lenis } = useLenis();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const hasMounted = useHasMounted();
  const reduceMotion = hasMounted && prefersReducedMotion;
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

  // URL as Source of Truth: open directly to ?plate=N on deep link
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("plate");
    if (!raw) return;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= MANASLU_PLATES.length) {
      const raf = window.requestAnimationFrame(() => {
        setActiveLightboxIndex(parsed - 1);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  // Warm upcoming plates along the horizontal rail so brisk scrolling never hits blank frames
  useRailImagePreload(MANASLU_RAIL_PRELOAD_ITEMS, activePlateNum - 1, {
    ahead: 4,
    behind: 1,
    enabled: activeLightboxIndex === null,
  });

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

  // Horizontal rail translation paired with layered inner-frame & typographic parallax.
  const trackX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -metrics.maxTranslate],
  );
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  const coverEnd = Math.max(
    0.01,
    (metrics.panels["cover"]?.width ?? metrics.viewportWidth) /
      Math.max(1, metrics.maxTranslate),
  );
  const heroImgX = useTransform(scrollYProgress, [0, coverEnd], ["0%", "10%"]);
  const heroImgScale = useTransform(
    scrollYProgress,
    [0, coverEnd],
    [1.08, 1.0],
  );
  const heroMetaX = useTransform(scrollYProgress, [0, coverEnd], [0, -28]);
  const heroTitleX = useTransform(scrollYProgress, [0, coverEnd], [0, -64]);
  const heroRuleX = useTransform(scrollYProgress, [0, coverEnd], [0, -20]);
  const heroBtnX = useTransform(scrollYProgress, [0, coverEnd], [0, 36]);

  const prologueRange = panelVisibilityRange(metrics, "prologue", [0, 0.16]);

  const colophonPanel = metrics.panels["colophon"];
  const colophonStart = colophonPanel
    ? clamp01(
        (colophonPanel.left - metrics.viewportWidth) /
          Math.max(1, metrics.maxTranslate),
      )
    : 0.9;
  const colophonEnd = Math.max(colophonStart + 0.01, 1);
  const colophonTopX = useTransform(
    scrollYProgress,
    [colophonStart, colophonEnd],
    [36, 0],
  );
  const colophonLinksX = useTransform(
    scrollYProgress,
    [colophonStart, colophonEnd],
    [56, 0],
  );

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
      className={`${styles.page} ${notoSerifDevanagari.variable}`}
      data-polarity={pastCover ? "light" : "dark"}
    >
      <ManasluCursor enabled={!reduceMotion && activeLightboxIndex === null} />

      <ManasluNavbar pastCover={pastCover} />

      <section
        ref={sectionRef}
        id="manaslu-book"
        aria-label={MANASLU_COPY.ui.bookAriaLabel}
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
              aria-label={MANASLU_COPY.ui.closeNotesAriaLabel}
              onClick={() => setMobileNotesOpen(false)}
            />
          )}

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
                aria-label={MANASLU_COPY.cover.ariaLabel}
                className={`${styles.railPanel} ${styles.railHeroPanel}`}
              >
                <div className={styles.heroGrid}>
                  <div className={styles.heroLeftCol}>
                    <motion.div
                      className={styles.heroTopMeta}
                      style={isDesktopHorizontal ? { x: heroMetaX } : undefined}
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.7,
                        delay: 0.12,
                        ease: HYOGEN_EASE,
                      }}
                    >
                      <span className={styles.heroSeriesIndex}>
                        {MANASLU_COPY.cover.seriesIndex}
                      </span>
                      <span className={styles.heroSeriesRegion}>
                        {MANASLU_COPY.cover.region}
                      </span>
                    </motion.div>

                    <div className={styles.heroTitleBlock}>
                      <motion.h1
                        className={styles.heroTitle}
                        style={
                          isDesktopHorizontal ? { x: heroTitleX } : undefined
                        }
                        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.85,
                          delay: 0.16,
                          ease: HYOGEN_EASE,
                        }}
                      >
                        <span className={styles.heroNativeTitle} lang="ne">
                          {MANASLU_COPY.cover.nativeTitle}
                        </span>
                        <span>{MANASLU_COPY.cover.title}</span>
                      </motion.h1>

                      <motion.div
                        className={styles.heroRuleRow}
                        style={
                          isDesktopHorizontal ? { x: heroRuleX } : undefined
                        }
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          duration: 0.8,
                          delay: 0.34,
                          ease: HYOGEN_EASE,
                        }}
                      >
                        <p className={styles.heroSubtitle}>
                          <span>{MANASLU_COPY.cover.subtitle}</span>
                          <span className={styles.heroSubtitleMeta}>
                            {MANASLU_COPY.cover.subtitleMeta}
                          </span>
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
                      <motion.div
                        className={styles.heroImageParallax}
                        style={
                          isDesktopHorizontal
                            ? { x: heroImgX, scale: heroImgScale }
                            : undefined
                        }
                      >
                        <Image
                          src={MANASLU_COVER_PLATE.src}
                          alt={MANASLU_COVER_PLATE.alt}
                          fill
                          loading="eager"
                          fetchPriority="high"
                          sizes="(min-width: 768px) 64vw, 100vw"
                          className={styles.heroImage}
                        />
                      </motion.div>
                    </motion.div>

                    <motion.button
                      type="button"
                      className={styles.heroCircleBtn}
                      style={isDesktopHorizontal ? { x: heroBtnX } : undefined}
                      aria-label={MANASLU_COPY.cover.enterAriaLabel}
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
                    </motion.button>
                  </div>
                </div>
              </section>

              {/* ── PROLOGUE: ROUTE & ELEVATION (LIGHT EXHIBITION GROUND) ── */}
              <section
                id="prologue"
                data-rail-panel="prologue"
                aria-label={MANASLU_COPY.prologue.ariaLabel}
                className={`${styles.railPanel} ${styles.railProloguePanel}`}
              >
                <ElevationProfile
                  days={MANASLU_DAYS}
                  activeDayId={activeDayId}
                  onSelectDay={(id) => scrollToPanel(id)}
                  onFocusPrologue={() => scrollToPanel("prologue")}
                  scrollYProgress={scrollYProgress}
                  visibilityRange={prologueRange}
                  parallaxEnabled={isDesktopHorizontal}
                />
              </section>

              {/* ── TEN DAYS (HYOGEN WHITE GALLERY COLUMNS, 1PX DIVIDERS) ── */}
              {MANASLU_DAYS.map((day, dayIdx) => (
                <div key={day.id} id={day.id} className={styles.dayGroup}>
                  {dayIdx > 0 && (
                    <DayDivider
                      day={day}
                      metrics={metrics}
                      scrollYProgress={scrollYProgress}
                      parallaxEnabled={isDesktopHorizontal}
                    />
                  )}

                  {day.segments.map((segment) => {
                    if (segment.kind === "stack") {
                      return (
                        <StackedDiptychPanel
                          key={segment.id}
                          segment={segment}
                          metrics={metrics}
                          scrollYProgress={scrollYProgress}
                          parallaxEnabled={isDesktopHorizontal}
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
                        metrics={metrics}
                        scrollYProgress={scrollYProgress}
                        parallaxEnabled={isDesktopHorizontal}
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
                <motion.div
                  className={styles.colophonTop}
                  style={isDesktopHorizontal ? { x: colophonTopX } : undefined}
                >
                  <span className={styles.colophonEyebrow}>
                    {MANASLU_COPY.colophon.eyebrow}
                  </span>
                  <h2 className={styles.colophonTitle}>
                    {MANASLU_COPY.colophon.title}
                  </h2>
                  <p className={styles.colophonSpec}>
                    {MANASLU_COPY.colophon.specLines.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                    {MANASLU_COPY.colophon.cameraSpecPrefix} ·{" "}
                    {MANASLU_PLATES.length} {MANASLU_COPY.colophon.platesUnit}
                  </p>
                </motion.div>

                <motion.div
                  className={styles.colophonLinks}
                  style={
                    isDesktopHorizontal ? { x: colophonLinksX } : undefined
                  }
                >
                  <Link
                    href="/gallery"
                    className={`${styles.colophonLink} ${styles.rollTrigger}`}
                  >
                    <span aria-hidden="true">←</span>
                    <RollLabel text={MANASLU_COPY.colophon.backToGalleryLabel} />
                  </Link>
                  {MANASLU_COPY.colophon.relatedLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`${styles.colophonLink} ${styles.rollTrigger}`}
                    >
                      <RollLabel text={item.label} />
                      <DiagonalArrow />
                    </Link>
                  ))}
                  <button
                    type="button"
                    className={`${styles.colophonLink} ${styles.rollTrigger}`}
                    onClick={() => scrollToPanel("cover")}
                  >
                    <RollLabel text={MANASLU_COPY.colophon.backToCoverLabel} />
                    <span aria-hidden="true">↑</span>
                  </button>
                </motion.div>
              </footer>
            </motion.div>
          </div>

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

          {/* ── BOTTOM RUNNING FOLIO BAR (LIGHT GALLERY CHROME) ── */}
          <nav
            aria-label={MANASLU_COPY.ui.folioNavAriaLabel}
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
                    onPointerEnter={() => warmManasluDay(day.id)}
                    onFocus={() => warmManasluDay(day.id)}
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
                aria-label={MANASLU_COPY.ui.previousPlateAriaLabel}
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
                aria-label={MANASLU_COPY.ui.nextPlateAriaLabel}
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
