"use client";

import type { CSSProperties } from "react";
import {
  PhotoViewer,
  type ViewerGroup,
  type ViewerPlate,
} from "@/components/common/PhotoViewer";
import {
  ANGKOR_CHAPTERS,
  ANGKOR_COPY,
  ANGKOR_PLATES,
  formatPlateExif,
} from "../story";

interface AngkorLightboxProps {
  activeIndex: number | null;
  isSheetMode: boolean;
  onChangeIndex: (nextIndex: number) => void;
  onToggleSheet: (open: boolean) => void;
  onClose: (finalIndex: number | null) => void;
}

const ANGKOR_VIEWER_PLATES: ViewerPlate[] = ANGKOR_PLATES.map((plate) => ({
  index: plate.index,
  id: plate.id,
  src: plate.src,
  thumb: plate.thumb,
  alt: plate.alt,
  ratio: plate.ratio,
  frameCode: plate.frameCode,
  location: plate.location,
  caption: plate.caption,
  meta: `${plate.sanctuary} · ${plate.dateLabel} ${plate.timeLabel} · ${formatPlateExif(plate)}`,
}));

const ANGKOR_VIEWER_GROUPS: ViewerGroup[] = ANGKOR_CHAPTERS.map((chapter) => ({
  id: chapter.id,
  tag: chapter.roman,
  title: chapter.title,
  meta: `${chapter.sanctuary} · ${chapter.timeWindow} · ${chapter.plates.length} ${
    chapter.plates.length === 1
      ? ANGKOR_COPY.ui.lightbox.plateSingular
      : ANGKOR_COPY.ui.lightbox.platePlural
  }`,
  plates: chapter.plates.map((plate) => ANGKOR_VIEWER_PLATES[plate.index]),
}));

const ANGKOR_THEME_VARS = {
  "--pv-bg": "#0b0a09",
  "--pv-backdrop": "rgba(11, 10, 9, 0.96)",
  "--pv-ink": "#f4f0e8",
  "--pv-ink-2": "rgba(244, 240, 232, 0.74)",
  "--pv-ink-3": "rgba(244, 240, 232, 0.5)",
  "--pv-rule": "rgba(244, 240, 232, 0.12)",
  "--pv-accent": "#df7b47",
  "--pv-sheet-bg": "var(--kertas-ground, #faf8f5)",
  "--pv-sheet-surface": "var(--kertas-parchment, #eeece7)",
  "--pv-sheet-ink": "var(--dakwat, #1d1a16)",
  "--pv-sheet-ink-2": "var(--dakwat-2, #45423d)",
  "--pv-sheet-ink-3": "var(--dakwat-3, #6b6760)",
  "--pv-sheet-rule": "rgba(29, 26, 22, 0.14)",
  "--pv-sheet-accent": "#b85227",
} as CSSProperties;

export function AngkorLightbox({
  activeIndex,
  isSheetMode,
  onChangeIndex,
  onToggleSheet,
  onClose,
}: AngkorLightboxProps) {
  return (
    <PhotoViewer
      plates={ANGKOR_VIEWER_PLATES}
      groups={ANGKOR_VIEWER_GROUPS}
      activeIndex={activeIndex}
      isSheetMode={isSheetMode}
      onChangeIndex={onChangeIndex}
      onToggleSheet={onToggleSheet}
      onClose={onClose}
      sheetSummary={`${ANGKOR_PLATES.length} ${ANGKOR_COPY.ui.lightbox.sheetSummarySuffix}`}
      themeVars={ANGKOR_THEME_VARS}
    />
  );
}
