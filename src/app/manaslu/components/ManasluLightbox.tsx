"use client";

import type { CSSProperties } from "react";
import {
  PhotoViewer,
  type ViewerGroup,
  type ViewerPlate,
} from "@/components/common/PhotoViewer";
import {
  MANASLU_COPY,
  MANASLU_DAYS,
  MANASLU_PLATES,
  formatPlateExif,
} from "../story";
import styles from "../manaslu.module.scss";

interface ManasluLightboxProps {
  activeIndex: number | null;
  isSheetMode: boolean;
  onChangeIndex: (nextIndex: number) => void;
  onToggleSheet: (open: boolean) => void;
  onClose: (finalIndex: number | null) => void;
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

const MANASLU_VIEWER_PLATES: ViewerPlate[] = MANASLU_PLATES.map((plate) => {
  const exif = formatPlateExif(plate);
  return {
    index: plate.index,
    id: plate.id,
    src: plate.src,
    thumb: plate.thumb,
    alt: plate.alt,
    ratio: plate.ratio,
    frameCode: plate.frameCode,
    location: plate.location,
    caption: plate.caption,
    meta: `${plate.dayLabel} · ${plate.elevationLabel} · ${plate.climateZone}${
      exif ? ` · ${exif}` : ""
    }`,
  };
});

const MANASLU_VIEWER_GROUPS: ViewerGroup[] = MANASLU_DAYS.map((day) => ({
  id: day.id,
  tag: String(day.dayNumber).padStart(2, "0"),
  title: day.route,
  meta: `${day.date} · ${day.elevationLabel} · ${day.climateZone}`,
  plates: day.plates.map((plate) => MANASLU_VIEWER_PLATES[plate.index]),
}));

const MANASLU_THEME_VARS = {
  "--pv-bg": "#000000",
  "--pv-backdrop": "rgba(0, 0, 0, 0.96)",
  "--pv-ink": "#ffffff",
  "--pv-ink-2": "rgba(255, 255, 255, 0.74)",
  "--pv-ink-3": "rgba(255, 255, 255, 0.5)",
  "--pv-rule": "rgba(255, 255, 255, 0.14)",
  "--pv-accent": "rgba(255, 255, 255, 0.88)",
  "--pv-sheet-bg": "var(--kertas-ground, #faf8f5)",
  "--pv-sheet-surface": "var(--kertas-parchment, #eeece7)",
  "--pv-sheet-ink": "var(--dakwat, #1d1a16)",
  "--pv-sheet-ink-2": "var(--dakwat-2, #45423d)",
  "--pv-sheet-ink-3": "var(--dakwat-3, #6b6760)",
  "--pv-sheet-rule": "rgba(29, 26, 22, 0.14)",
  "--pv-sheet-accent": "var(--dakwat, #1d1a16)",
} as CSSProperties;

export function ManasluLightbox({
  activeIndex,
  isSheetMode,
  onChangeIndex,
  onToggleSheet,
  onClose,
}: ManasluLightboxProps) {
  return (
    <PhotoViewer
      plates={MANASLU_VIEWER_PLATES}
      groups={MANASLU_VIEWER_GROUPS}
      activeIndex={activeIndex}
      isSheetMode={isSheetMode}
      onChangeIndex={onChangeIndex}
      onToggleSheet={onToggleSheet}
      onClose={onClose}
      sheetSummary={`${MANASLU_PLATES.length} ${MANASLU_COPY.ui.lightbox.sheetSummarySuffix}`}
      actionButtonClassName={styles.rollTrigger}
      renderActionLabel={(text) => <RollLabel text={text} />}
      themeVars={MANASLU_THEME_VARS}
    />
  );
}
