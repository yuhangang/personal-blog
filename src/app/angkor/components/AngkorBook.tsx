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
import { Noto_Serif_Khmer } from "next/font/google";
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
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { useLenis } from "@/components/common/SmoothScroll/SmoothScroll";
import { RevealImage } from "@/components/common/RevealImage/RevealImage";
import {
  useRailImagePreload,
  warmImage,
  type RailPreloadItem,
} from "@/lib/imagePreload";
import {
  ANGKOR_CHAPTERS,
  ANGKOR_COPY,
  ANGKOR_COVER_PLATE,
  ANGKOR_PLATES,
  type AngkorChapter,
  type AngkorChapterId,
  type AngkorPlate,
  type AngkorSegment,
  type AngkorSurface,
} from "../story";
import { AngkorNavbar } from "./AngkorNavbar";
import { AngkorSitePlan } from "./AngkorSitePlan";
import { AngkorLightbox } from "./AngkorLightbox";
import styles from "../angkor.module.scss";

interface PanelMeasure {
  left: number;
  width: number;
}

interface RailMetrics {
  maxTranslate: number;
  viewportWidth: number;
  chapterPanelWidth: number;
  totalScrollPx: number;
  panels: Record<string, PanelMeasure>;
}

const DEFAULT_METRICS: RailMetrics = {
  maxTranslate: 24000,
  viewportWidth: 1440,
  chapterPanelWidth: 328,
  totalScrollPx: 20400,
  panels: {},
};

const notoSerifKhmer = Noto_Serif_Khmer({
  subsets: ["khmer"],
  weight: ["400", "500", "600"],
  variable: "--font-khmer",
  display: "swap",
});

const RAIL_EASE: [number, number, number, number] = [0.2, 1, 0.2, 1];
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
    (panel.left + panel.width - metrics.chapterPanelWidth) /
    metrics.maxTranslate;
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
  if (!panel || metrics.maxTranslate <= 1 || metrics.chapterPanelWidth <= 0) {
    return [1, 1.01];
  }
  const fadeStart =
    (panel.left - metrics.chapterPanelWidth + 24) / metrics.maxTranslate;
  const fadeEnd =
    (panel.left - metrics.chapterPanelWidth + 96) / metrics.maxTranslate;
  if (
    !Number.isFinite(fadeStart) ||
    !Number.isFinite(fadeEnd) ||
    fadeEnd <= fadeStart + 0.0005
  ) {
    return [1, 1.01];
  }
  return [fadeStart, fadeEnd];
}

function useStickyExitOpacity(
  scrollYProgress: MotionValue<number>,
  exitStart: number,
  exitEnd: number,
) {
  return useTransform(scrollYProgress, (p) => {
    if (exitEnd <= exitStart + 0.0005 || p <= exitStart) return 1;
    if (p >= exitEnd) return 0;
    return 1 - (p - exitStart) / (exitEnd - exitStart);
  });
}

const PLATE_PANEL_KEYS: string[] = ANGKOR_CHAPTERS.flatMap((chapter) =>
  chapter.segments.flatMap((seg) => seg.plates.map(() => seg.id)),
);

const CHAPTER_FIRST_PANEL: Record<AngkorChapterId, string> = Object.fromEntries(
  ANGKOR_CHAPTERS.map((chapter) => [
    chapter.id,
    chapter.segments[0]?.id ?? chapter.id,
  ]),
) as Record<AngkorChapterId, string>;

const CHAPTER_BY_ID: Record<AngkorChapterId, AngkorChapter> =
  Object.fromEntries(ANGKOR_CHAPTERS.map((c) => [c.id, c])) as Record<
    AngkorChapterId,
    AngkorChapter
  >;

const ANGKOR_SEGMENT_SIZES: Record<AngkorSegment["kind"], string> = {
  plate: "(min-width: 768px) 74vw, 100vw",
  stack: "(min-width: 768px) 42vw, 100vw",
  pair: "(min-width: 768px) 34vw, 50vw",
  frieze: "(min-width: 768px) 26vw, 72vw",
};

const ANGKOR_RAIL_PRELOAD_ITEMS: RailPreloadItem[] = ANGKOR_CHAPTERS.flatMap(
  (chapter) =>
    chapter.segments.flatMap((seg) =>
      seg.plates.map((plate) => ({
        src: plate.src,
        sizes: ANGKOR_SEGMENT_SIZES[seg.kind],
      })),
    ),
);

function warmAngkorChapter(chapterId: AngkorChapterId) {
  const chapter = CHAPTER_BY_ID[chapterId];
  if (!chapter) return;
  let warmed = 0;
  for (const seg of chapter.segments) {
    const sizes = ANGKOR_SEGMENT_SIZES[seg.kind];
    for (const plate of seg.plates) {
      warmImage(plate.src, sizes, { priority: "low" });
      warmed++;
      if (warmed >= 2) return;
    }
  }
}

function AngkorCursor({
  enabled,
  darkSurface,
}: {
  enabled: boolean;
  darkSurface: boolean;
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
      className={`${styles.customCursor} ${darkSurface ? styles.customCursorDark : ""}`}
      style={{ x: springX, y: springY }}
      animate={{
        scale: visible ? 1 : 0,
        opacity: visible ? 1 : 0,
      }}
      transition={{ duration: 0.24, ease: RAIL_EASE }}
    >
      <span className={styles.customCursorLabel}>
        {ANGKOR_COPY.ui.cursorLabel}
      </span>
    </motion.div>
  );
}

function StickyChapterPanel({
  panelRef,
  chapter,
  chapters,
  visible,
  mobileOpen,
  onCloseMobile,
  onSelectChapter,
  reduceMotion,
}: {
  panelRef: React.RefObject<HTMLElement | null>;
  chapter: AngkorChapter;
  chapters: AngkorChapter[];
  visible: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectChapter: (id: AngkorChapterId) => void;
  reduceMotion: boolean;
}) {
  const isDark = chapter.surface === "dark";

  return (
    <aside
      id="angkor-chapter-drawer"
      ref={panelRef}
      aria-label={`Chapter ${chapter.roman}: ${chapter.title}`}
      aria-hidden={!visible}
      className={`${styles.stickyChapterPanel} ${
        visible ? styles.stickyChapterPanelVisible : ""
      } ${isDark ? styles.stickyChapterDark : styles.stickyChapterLight} ${
        mobileOpen ? styles.stickyChapterMobileOpen : ""
      }`}
    >
      <div className={styles.stickyChapterScroll}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={chapter.id}
            className={styles.stickyChapterContent}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: RAIL_EASE }}
          >
            <header className={styles.chapterHeader}>
              <div className={styles.chapterTopRow}>
                <div className={styles.chapterIndexPair}>
                  <span className={styles.chapterRoman}>{chapter.roman}</span>
                  <span className={styles.chapterTotal}>
                    {ANGKOR_COPY.ui.chapterTotal}
                  </span>
                </div>

                <div className={styles.chapterTopRight}>
                  <span className={styles.chapterDate}>{chapter.dateSpan}</span>
                  <button
                    type="button"
                    className={styles.mobileCollapseBtn}
                    onClick={onCloseMobile}
                    aria-label={ANGKOR_COPY.ui.closeNotesAriaLabel}
                  >
                    <span>{ANGKOR_COPY.ui.closeLabel}</span>
                    <ChevronDown
                      size={13}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <span className={styles.chapterPart}>{chapter.partLabel}</span>
              <h2 className={styles.chapterTitle}>{chapter.title}</h2>
            </header>

            <div className={styles.chapterFieldList}>
              <div className={styles.chapterFieldItem}>
                <span className={styles.chapterFieldLabel}>
                  {ANGKOR_COPY.ui.fieldLabels.architecture}
                </span>
                <p
                  className={`${styles.chapterFieldValue} ${styles.chapterFieldValueStrong}`}
                >
                  {chapter.architecture}
                </p>
              </div>
              <p className={styles.chapterNote}>{chapter.summary}</p>
            </div>

            <div
              className={styles.mobileDrawerChapters}
              role="group"
              aria-label={ANGKOR_COPY.ui.jumpToChapterAriaLabel}
            >
              {chapters.map((item) => {
                const isActive = item.id === chapter.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Chapter ${item.roman}: ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`${styles.mobileDrawerChapterBtn} ${
                      isActive ? styles.mobileDrawerChapterBtnActive : ""
                    }`}
                    onClick={() => onSelectChapter(item.id)}
                  >
                    {item.roman}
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

function ChapterDivider({
  chapter,
  metrics,
  scrollYProgress,
  parallaxEnabled,
}: {
  chapter: AngkorChapter;
  metrics: RailMetrics;
  scrollYProgress: MotionValue<number>;
  parallaxEnabled: boolean;
}) {
  const firstKey = chapter.segments[0]?.id ?? chapter.id;
  const [start, end] = panelVisibilityRange(metrics, firstKey);
  const labelY = useTransform(scrollYProgress, [start, end], [-26, 26]);

  return (
    <div
      className={`${styles.chapterDivider} ${
        chapter.surface === "dark" ? styles.chapterDividerDark : ""
      }`}
      aria-hidden="true"
    >
      <motion.span
        className={styles.chapterDividerLabel}
        style={parallaxEnabled ? { y: labelY } : undefined}
      >
        {chapter.roman}
      </motion.span>
    </div>
  );
}

function RailPlatePanel({
  panelKey,
  plate,
  surface,
  isThreshold,
  metrics,
  scrollYProgress,
  parallaxEnabled,
  onOpen,
  onFocusPanel,
}: {
  panelKey: string;
  plate: AngkorPlate;
  surface: AngkorSurface;
  isThreshold?: boolean;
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
  const footOpacity = useStickyExitOpacity(scrollYProgress, exitStart, exitEnd);

  return (
    <figure
      data-rail-panel={panelKey}
      data-surface={surface}
      className={`${styles.railPanel} ${styles.railPlatePanel} ${
        surface === "dark" ? styles.panelDark : styles.panelLight
      } ${isThreshold ? styles.panelObsidian : ""}`}
      style={{ "--plate-ratio": plate.ratio } as CSSProperties}
    >
      <button
        type="button"
        data-cursor="view"
        data-plate-index={plate.index}
        aria-haspopup="dialog"
        aria-label={`Open plate ${plate.frameCode}: ${plate.location} — ${plate.caption}`}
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
                sizes={ANGKOR_SEGMENT_SIZES.plate}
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
          <span className={styles.plateFootRight}>
            <ArrowUpRight
              size={14}
              strokeWidth={1.5}
              className={styles.plateArrow}
              aria-hidden="true"
            />
          </span>
        </motion.span>
      </button>
    </figure>
  );
}

function StackedDiptychPanel({
  segment,
  surface,
  metrics,
  scrollYProgress,
  parallaxEnabled,
  onOpen,
  onFocusPanel,
}: {
  segment: AngkorSegment;
  surface: AngkorSurface;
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
  const footOpacity = useStickyExitOpacity(scrollYProgress, exitStart, exitEnd);

  if (!topPlate || !bottomPlate) return null;

  const stackItems = [
    { plate: topPlate, x: topImgX, scale: 1.11 },
    { plate: bottomPlate, x: bottomImgX, scale: 1.1 },
  ];

  return (
    <div
      data-rail-panel={segment.id}
      data-surface={surface}
      className={`${styles.railPanel} ${styles.railStackPanel} ${
        surface === "dark" ? styles.panelDark : styles.panelLight
      }`}
    >
      {stackItems.map(({ plate, x, scale }) => (
        <figure key={plate.id} className={styles.railStackItem}>
          <button
            type="button"
            data-cursor="view"
            data-plate-index={plate.index}
            aria-haspopup="dialog"
            aria-label={`Open plate ${plate.frameCode}: ${plate.location} — ${plate.caption}`}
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
                  sizes={ANGKOR_SEGMENT_SIZES.stack}
                  className={styles.plateImg}
                />
              </motion.span>
            </span>
            <motion.span
              className={styles.stackFoot}
              style={parallaxEnabled ? { opacity: footOpacity } : undefined}
            >
              <span className={styles.plateMeta}>
                <span className={styles.stackLocation}>{plate.location}</span>
              </span>
            </motion.span>
          </button>
        </figure>
      ))}
    </div>
  );
}

function PortraitPairPanel({
  segment,
  surface,
  metrics,
  scrollYProgress,
  parallaxEnabled,
  onOpen,
  onFocusPanel,
}: {
  segment: AngkorSegment;
  surface: AngkorSurface;
  metrics: RailMetrics;
  scrollYProgress: MotionValue<number>;
  parallaxEnabled: boolean;
  onOpen: (index: number) => void;
  onFocusPanel: (key: string) => void;
}) {
  const [left, right] = segment.plates;
  const [start, end] = panelVisibilityRange(metrics, segment.id);
  const [exitStart, exitEnd] = panelStickyExitRange(metrics, segment.id);
  const leftImgX = useTransform(scrollYProgress, [start, end], ["-3.8%", "3.8%"]);
  const rightImgX = useTransform(scrollYProgress, [start, end], ["-5.2%", "5.2%"]);
  const footOpacity = useStickyExitOpacity(scrollYProgress, exitStart, exitEnd);

  if (!left || !right) return null;
  const pairRatio = Number((left.ratio + right.ratio).toFixed(4));
  const pairItems = [
    { plate: left, x: leftImgX, scale: 1.09 },
    { plate: right, x: rightImgX, scale: 1.11 },
  ];

  return (
    <div
      data-rail-panel={segment.id}
      data-surface={surface}
      className={`${styles.railPanel} ${styles.railPairPanel} ${
        surface === "dark" ? styles.panelDark : styles.panelLight
      }`}
      style={{ "--pair-ratio": pairRatio } as CSSProperties}
    >
      <div className={styles.pairGrid}>
        {pairItems.map(({ plate, x, scale }) => (
          <figure
            key={plate.id}
            className={styles.pairItem}
            style={{ "--plate-ratio": plate.ratio } as CSSProperties}
          >
            <button
              type="button"
              data-cursor="view"
              data-plate-index={plate.index}
              aria-haspopup="dialog"
              aria-label={`Open plate ${plate.frameCode}: ${plate.location} — ${plate.caption}`}
              className={styles.pairPlateBtn}
              onClick={() => onOpen(plate.index)}
              onPointerEnter={() =>
                warmImage(plate.src, "100vw", { priority: "low" })
              }
              onFocus={() => {
                warmImage(plate.src, "100vw", { priority: "low" });
                onFocusPanel(segment.id);
              }}
            >
              <span className={styles.pairMedia}>
                <motion.span
                  className={styles.plateParallaxInner}
                  style={parallaxEnabled ? { x, scale } : undefined}
                >
                  <RevealImage
                    src={plate.src}
                    alt={plate.alt}
                    fill
                    loading="lazy"
                    sizes={ANGKOR_SEGMENT_SIZES.pair}
                    className={styles.plateImg}
                  />
                </motion.span>
              </span>
              <motion.span
                className={styles.pairFoot}
                style={parallaxEnabled ? { opacity: footOpacity } : undefined}
              >
                <span className={styles.plateMeta}>
                  <span className={styles.stackLocation}>{plate.location}</span>
                </span>
              </motion.span>
            </button>
          </figure>
        ))}
      </div>
    </div>
  );
}

function FriezeTriptychPanel({
  segment,
  surface,
  metrics,
  scrollYProgress,
  parallaxEnabled,
  onOpen,
  onFocusPanel,
}: {
  segment: AngkorSegment;
  surface: AngkorSurface;
  metrics: RailMetrics;
  scrollYProgress: MotionValue<number>;
  parallaxEnabled: boolean;
  onOpen: (index: number) => void;
  onFocusPanel: (key: string) => void;
}) {
  const [start, end] = panelVisibilityRange(metrics, segment.id);
  const [exitStart, exitEnd] = panelStickyExitRange(metrics, segment.id);
  const imgX = useTransform(scrollYProgress, [start, end], ["-3.5%", "3.5%"]);
  const footOpacity = useStickyExitOpacity(scrollYProgress, exitStart, exitEnd);

  if (segment.plates.length !== 3) return null;
  const totalRatio = Number(
    segment.plates.reduce((sum, p) => sum + p.ratio, 0).toFixed(4),
  );

  return (
    <div
      data-rail-panel={segment.id}
      data-surface={surface}
      className={`${styles.railPanel} ${styles.railFriezePanel} ${
        surface === "dark" ? styles.panelDark : styles.panelLight
      }`}
      style={{ "--frieze-ratio": totalRatio } as CSSProperties}
    >
      <div className={styles.friezeInner}>
        <div className={styles.friezeRow}>
          {segment.plates.map((plate) => (
            <figure
              key={plate.id}
              className={styles.friezeItem}
              style={{ "--plate-ratio": plate.ratio } as CSSProperties}
            >
              <button
                type="button"
                data-cursor="view"
                data-plate-index={plate.index}
                aria-haspopup="dialog"
                aria-label={`Open plate ${plate.frameCode}: ${plate.location} — ${plate.caption}`}
                className={styles.friezePlateBtn}
                onClick={() => onOpen(plate.index)}
                onPointerEnter={() =>
                  warmImage(plate.src, "100vw", { priority: "low" })
                }
                onFocus={() => {
                  warmImage(plate.src, "100vw", { priority: "low" });
                  onFocusPanel(segment.id);
                }}
              >
                <span className={styles.friezeMedia}>
                  <motion.span
                    className={styles.plateParallaxInner}
                    style={parallaxEnabled ? { x: imgX, scale: 1.08 } : undefined}
                  >
                    <RevealImage
                      src={plate.src}
                      alt={plate.alt}
                      fill
                      loading="lazy"
                      sizes={ANGKOR_SEGMENT_SIZES.frieze}
                      className={styles.plateImg}
                    />
                  </motion.span>
                </span>
                <motion.span
                  className={styles.friezeMeta}
                  style={parallaxEnabled ? { opacity: footOpacity } : undefined}
                >
                  <span className={styles.stackLocation}>{plate.caption}</span>
                </motion.span>
              </button>
            </figure>
          ))}
        </div>

        {segment.note && (
          <motion.p
            className={styles.friezeNote}
            style={parallaxEnabled ? { opacity: footOpacity } : undefined}
          >
            {segment.note}
          </motion.p>
        )}
      </div>
    </div>
  );
}

export function AngkorBook() {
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
  const [activeChapterId, setActiveChapterId] =
    useState<AngkorChapterId>("first-light");
  const [activePlateNum, setActivePlateNum] = useState(1);
  const [pastCover, setPastCover] = useState(false);
  const [inChapters, setInChapters] = useState(false);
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
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= ANGKOR_PLATES.length) {
      const raf = window.requestAnimationFrame(() => {
        setActiveLightboxIndex(parsed - 1);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  // Warm upcoming plates along the horizontal rail so brisk scrolling never hits blank frames
  useRailImagePreload(ANGKOR_RAIL_PRELOAD_ITEMS, activePlateNum - 1, {
    ahead: 4,
    behind: 1,
    enabled: activeLightboxIndex === null,
  });

  const showMobileDrawer = inChapters && mobileNotesOpen;

  const activeChapter =
    CHAPTER_BY_ID[activeChapterId] ?? ANGKOR_CHAPTERS[0];
  const activeSurface: AngkorSurface = "dark";

  useEffect(() => {
    document.documentElement.classList.add("angkor-scroll");
    document.body.style.backgroundColor = "#0b0a09";
    return () => {
      document.body.style.backgroundColor = "";
      document.documentElement.classList.remove("angkor-scroll");
    };
  }, []);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  useLayoutEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const desktopMode = vw >= 768 && !reduceMotion;
      setIsDesktopHorizontal(desktopMode);

      const track = trackRef.current;
      const viewport = viewportRef.current;
      if (!track || !viewport) return;

      const viewportWidth = viewport.clientWidth || vw;
      const chapterPanelWidth =
        vw >= 768
          ? Math.round(
              stickyPanelRef.current?.offsetWidth ||
                Math.min(356, Math.max(292, vw * 0.24)),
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
        chapterPanelWidth,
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
  const coverImgX = useTransform(scrollYProgress, [0, coverEnd], ["0%", "8%"]);
  const coverImgScale = useTransform(
    scrollYProgress,
    [0, coverEnd],
    [1.06, 1.0],
  );
  const coverKickerX = useTransform(scrollYProgress, [0, coverEnd], [0, -24]);
  const coverTitleX = useTransform(scrollYProgress, [0, coverEnd], [0, -56]);
  const coverSubtitleX = useTransform(scrollYProgress, [0, coverEnd], [0, -18]);
  const coverBtnX = useTransform(scrollYProgress, [0, coverEnd], [0, 32]);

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

      const firstChapterKey = CHAPTER_FIRST_PANEL["first-light"];
      const firstChapterLeft =
        metrics.panels[firstChapterKey]?.left ?? metrics.viewportWidth * 1.5;
      const colophonLeft = metrics.panels["colophon"]?.left ?? Infinity;

      const chapterEntryThreshold =
        metrics.chapterPanelWidth > 0
          ? firstChapterLeft - metrics.chapterPanelWidth - 16
          : firstChapterLeft - metrics.viewportWidth * 0.35;
      const colophonHideThreshold =
        metrics.chapterPanelWidth > 0
          ? colophonLeft - metrics.viewportWidth + 180
          : colophonLeft - metrics.viewportWidth * 0.45;

      const showChapterPanel =
        scrollX >= chapterEntryThreshold && scrollX < colophonHideThreshold;
      setInChapters((prev) =>
        prev === showChapterPanel ? prev : showChapterPanel,
      );

      const readingEdgeX =
        metrics.chapterPanelWidth > 0
          ? scrollX + metrics.chapterPanelWidth + 140
          : scrollX + metrics.viewportWidth * 0.42;

      let currentChapter: AngkorChapterId = "first-light";
      for (const chapter of ANGKOR_CHAPTERS) {
        const p = metrics.panels[CHAPTER_FIRST_PANEL[chapter.id]];
        if (p && readingEdgeX >= p.left) {
          currentChapter = chapter.id;
        }
      }
      setActiveChapterId((prev) =>
        prev === currentChapter ? prev : currentChapter,
      );

      const plateAnchorX =
        metrics.chapterPanelWidth > 0
          ? scrollX + metrics.chapterPanelWidth
          : scrollX;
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
        key in CHAPTER_FIRST_PANEL
          ? CHAPTER_FIRST_PANEL[key as AngkorChapterId]
          : key;
      const panel = metrics.panels[resolvedKey];
      const isLeadPanel =
        resolvedKey === "cover" ||
        resolvedKey === "prologue" ||
        resolvedKey === "colophon";
      const leftOffset = isLeadPanel ? 0 : metrics.chapterPanelWidth;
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

  // Horizontal trackpad wheel (deltaX) also drives the rail smoothly on desktop.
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

  // ArrowLeft / ArrowRight keyboard navigation along the rail, plus Escape for mobile notes drawer.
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

  return (
    <main
      className={`${styles.page} ${notoSerifKhmer.variable}`}
      data-polarity={activeSurface}
    >
      <AngkorCursor
        enabled={!reduceMotion && activeLightboxIndex === null}
        darkSurface={activeSurface === "dark"}
      />

      <AngkorNavbar
        pastCover={pastCover}
        surface={activeSurface}
        activeChapterRoman={activeChapter.roman}
      />

      <section
        ref={sectionRef}
        id="angkor-book"
        aria-label={ANGKOR_COPY.ui.bookAriaLabel}
        className={`${styles.bookSection} ${
          isDesktopHorizontal
            ? styles.bookSectionDesktop
            : styles.bookSectionNative
        }`}
        style={sectionHeight ? { height: `${sectionHeight}px` } : undefined}
      >
        <div
          className={`${styles.bookViewportShell} ${
            activeSurface === "dark" ? styles.shellDark : styles.shellLight
          }`}
        >
          {showMobileDrawer && (
            <button
              type="button"
              className={styles.mobileDrawerScrim}
              aria-label={ANGKOR_COPY.ui.closeNotesAriaLabel}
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
              {/* ── COVER: FULL-BLEED DAWN SILHOUETTE (DSC05770-2) ── */}
              <section
                id="cover"
                data-rail-panel="cover"
                aria-label={ANGKOR_COPY.cover.ariaLabel}
                className={`${styles.railPanel} ${styles.railHeroPanel}`}
              >
                <div className={styles.coverMedia} aria-hidden="true">
                  <motion.div
                    className={styles.coverImageParallax}
                    style={
                      isDesktopHorizontal
                        ? { x: coverImgX, scale: coverImgScale }
                        : undefined
                    }
                  >
                    <Image
                      src={ANGKOR_COVER_PLATE.src}
                      alt={ANGKOR_COVER_PLATE.alt}
                      fill
                      loading="eager"
                      fetchPriority="high"
                      sizes="100vw"
                      className={styles.coverImg}
                    />
                  </motion.div>
                  <div className={styles.coverScrimTop} />
                  <div className={styles.coverScrimBottom} />
                </div>

                <div className={styles.coverContent}>
                  <div className={styles.coverFooter}>
                    <div className={styles.coverTitleGroup}>
                      <motion.p
                        className={styles.coverKicker}
                        style={
                          isDesktopHorizontal ? { x: coverKickerX } : undefined
                        }
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.65,
                          delay: 0.08,
                          ease: RAIL_EASE,
                        }}
                      >
                        {ANGKOR_COPY.cover.kicker}
                      </motion.p>
                      <motion.h1
                        className={styles.coverTitle}
                        style={
                          isDesktopHorizontal ? { x: coverTitleX } : undefined
                        }
                        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.85,
                          delay: 0.14,
                          ease: RAIL_EASE,
                        }}
                      >
                        <span className={styles.coverNativeTitle} lang="km">
                          {ANGKOR_COPY.cover.nativeTitle}
                        </span>
                        <span>{ANGKOR_COPY.cover.title}</span>
                      </motion.h1>
                      <motion.p
                        className={styles.coverSubtitle}
                        style={
                          isDesktopHorizontal
                            ? { x: coverSubtitleX }
                            : undefined
                        }
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          duration: 0.8,
                          delay: 0.28,
                          ease: RAIL_EASE,
                        }}
                      >
                        {ANGKOR_COPY.cover.subtitlePrefix} ·{" "}
                        {ANGKOR_PLATES.length} {ANGKOR_COPY.cover.platesUnit}
                      </motion.p>
                    </div>

                    <motion.button
                      type="button"
                      className={styles.heroCircleBtn}
                      style={isDesktopHorizontal ? { x: coverBtnX } : undefined}
                      aria-label={ANGKOR_COPY.cover.enterAriaLabel}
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
                          stroke="rgba(244, 240, 232, 0.26)"
                          strokeWidth="1"
                        />
                        <circle
                          className={styles.heroCircleStroke}
                          cx="36"
                          cy="36"
                          r="34"
                          stroke="#f4f0e8"
                          strokeWidth="1"
                        />
                      </svg>
                      <span
                        className={styles.heroCircleArrow}
                        aria-hidden="true"
                      >
                        <svg
                          width="20"
                          height="12"
                          viewBox="0 0 20 12"
                          fill="none"
                        >
                          <path
                            d="M1 6H18.5M18.5 6L13.5 1M18.5 6L13.5 11"
                            stroke="currentColor"
                            strokeWidth="1.15"
                          />
                        </svg>
                      </span>
                    </motion.button>
                  </div>
                </div>
              </section>

              {/* ── PROLOGUE: ARCHITECTURAL SURVEY & CHAPTER LEDGER ── */}
              <section
                id="prologue"
                data-rail-panel="prologue"
                aria-label={ANGKOR_COPY.prologue.ariaLabel}
                className={`${styles.railPanel} ${styles.railProloguePanel}`}
              >
                <AngkorSitePlan
                  chapters={ANGKOR_CHAPTERS}
                  activeChapterId={activeChapterId}
                  onSelectChapter={(id) => scrollToPanel(id)}
                  onFocusPrologue={() => scrollToPanel("prologue")}
                  scrollYProgress={scrollYProgress}
                  visibilityRange={prologueRange}
                  parallaxEnabled={isDesktopHorizontal}
                />
              </section>

              {/* ── SEVEN CHAPTERS ACROSS ANGKOR WAT & ANGKOR THOM ── */}
              {ANGKOR_CHAPTERS.map((chapter, chIdx) => (
                <div
                  key={chapter.id}
                  id={chapter.id}
                  className={styles.chapterGroup}
                >
                  {chIdx > 0 && (
                    <ChapterDivider
                      chapter={chapter}
                      metrics={metrics}
                      scrollYProgress={scrollYProgress}
                      parallaxEnabled={isDesktopHorizontal}
                    />
                  )}

                  {chapter.segments.map((segment) => {
                    if (segment.kind === "stack") {
                      return (
                        <StackedDiptychPanel
                          key={segment.id}
                          segment={segment}
                          surface={chapter.surface}
                          metrics={metrics}
                          scrollYProgress={scrollYProgress}
                          parallaxEnabled={isDesktopHorizontal}
                          onOpen={openPlate}
                          onFocusPanel={scrollToPanel}
                        />
                      );
                    }

                    if (segment.kind === "pair") {
                      return (
                        <PortraitPairPanel
                          key={segment.id}
                          segment={segment}
                          surface={chapter.surface}
                          metrics={metrics}
                          scrollYProgress={scrollYProgress}
                          parallaxEnabled={isDesktopHorizontal}
                          onOpen={openPlate}
                          onFocusPanel={scrollToPanel}
                        />
                      );
                    }

                    if (segment.kind === "frieze") {
                      return (
                        <FriezeTriptychPanel
                          key={segment.id}
                          segment={segment}
                          surface={chapter.surface}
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
                        surface={chapter.surface}
                        isThreshold={chapter.id === "threshold"}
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
                    {ANGKOR_COPY.colophon.eyebrow}
                  </span>
                  <h2 className={styles.colophonTitle}>
                    {ANGKOR_COPY.colophon.title}
                  </h2>
                  <p className={styles.colophonSpec}>
                    {ANGKOR_COPY.colophon.specLines.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                    {ANGKOR_COPY.colophon.cameraSpecPrefix} ·{" "}
                    {ANGKOR_PLATES.length} {ANGKOR_COPY.colophon.platesUnit}
                  </p>
                </motion.div>

                <motion.nav
                  aria-label={ANGKOR_COPY.colophon.navAriaLabel}
                  className={styles.colophonLinks}
                  style={
                    isDesktopHorizontal ? { x: colophonLinksX } : undefined
                  }
                >
                  <Link href="/gallery" className={styles.colophonLink}>
                    <span aria-hidden="true">←</span>
                    <span>{ANGKOR_COPY.colophon.backToGalleryLabel}</span>
                  </Link>
                  {ANGKOR_COPY.colophon.relatedLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={styles.colophonLink}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                  <button
                    type="button"
                    className={styles.colophonLink}
                    onClick={() => scrollToPanel("cover")}
                  >
                    <span>{ANGKOR_COPY.colophon.backToCoverLabel}</span>
                    <span aria-hidden="true">↑</span>
                  </button>
                </motion.nav>
              </footer>
            </motion.div>
          </div>

          <StickyChapterPanel
            panelRef={stickyPanelRef}
            chapter={activeChapter}
            chapters={ANGKOR_CHAPTERS}
            visible={inChapters}
            mobileOpen={showMobileDrawer}
            onCloseMobile={() => setMobileNotesOpen(false)}
            onSelectChapter={(id) => {
              setMobileNotesOpen(false);
              scrollToPanel(id);
            }}
            reduceMotion={reduceMotion}
          />

          {/* ── BOTTOM RUNNING FOLIO BAR ── */}
          <nav
            aria-label={ANGKOR_COPY.ui.folioNavAriaLabel}
            className={`${styles.folioBar} ${
              pastCover ? styles.folioBarVisible : ""
            } ${activeSurface === "dark" ? styles.folioBarDark : styles.folioBarLight}`}
          >
            <div className={styles.folioProgressTrack} aria-hidden="true">
              <motion.span
                className={styles.folioProgressFill}
                style={
                  isDesktopHorizontal
                    ? { scaleX: progressScaleX }
                    : { scaleX: activePlateNum / ANGKOR_PLATES.length }
                }
              />
            </div>

            {inChapters ? (
              <button
                type="button"
                className={styles.folioMobileTrigger}
                aria-expanded={showMobileDrawer}
                aria-controls="angkor-chapter-drawer"
                aria-label={
                  showMobileDrawer
                    ? `Close chapter ${activeChapter.roman} notes`
                    : `Chapter ${activeChapter.roman}: ${activeChapter.title}. Open notes`
                }
                onClick={() => setMobileNotesOpen((prev) => !prev)}
              >
                <span className={styles.folioMobileRoman}>
                  {activeChapter.roman}
                </span>
                <span className={styles.folioMobileTitle}>
                  {activeChapter.title}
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

            <div className={styles.folioChapters}>
              {ANGKOR_CHAPTERS.map((chapter) => {
                const isActive = chapter.id === activeChapterId && inChapters;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    aria-label={`Chapter ${chapter.roman}: ${chapter.title}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`${styles.folioChapterBtn} ${
                      isActive ? styles.folioChapterBtnActive : ""
                    }`}
                    onPointerEnter={() => warmAngkorChapter(chapter.id)}
                    onFocus={() => warmAngkorChapter(chapter.id)}
                    onClick={() => scrollToPanel(chapter.id)}
                  >
                    {chapter.roman}
                  </button>
                );
              })}
            </div>

            <div className={styles.folioControls}>
              <button
                type="button"
                className={styles.folioStepBtn}
                aria-label={ANGKOR_COPY.ui.previousPlateAriaLabel}
                disabled={activePlateNum <= 1}
                onClick={() => stepPanels(-1)}
              >
                ←
              </button>
              <span className={styles.folioCount}>
                {String(activePlateNum).padStart(2, "0")} /{" "}
                {ANGKOR_PLATES.length}
              </span>
              <button
                type="button"
                className={styles.folioStepBtn}
                aria-label={ANGKOR_COPY.ui.nextPlateAriaLabel}
                disabled={activePlateNum >= ANGKOR_PLATES.length}
                onClick={() => stepPanels(1)}
              >
                →
              </button>
            </div>
          </nav>
        </div>
      </section>

      <AngkorLightbox
        activeIndex={activeLightboxIndex}
        isSheetMode={isSheetMode}
        onChangeIndex={setActiveLightboxIndex}
        onToggleSheet={setIsSheetMode}
        onClose={closeViewer}
      />
    </main>
  );
}
