"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { Cormorant_Garamond } from "next/font/google";
import {
  PhotoViewer,
  type ViewerGroup,
  type ViewerPlate,
} from "@/components/common/PhotoViewer";
import { ptTrack } from "@/utils/ga-events";
import { PANTAI_TIMOR_COPY } from "../config";
import { STORY_CHAPTERS, STORY_PLATES } from "../story";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal"],
  display: "swap",
});

interface LightboxProps {
  activeImageIndex: number | null;
  setActiveImageIndex: React.Dispatch<React.SetStateAction<number | null>>;
  isGridView: boolean;
  setIsGridView: (isGrid: boolean) => void;
  onSyncPlateOnClose?: (finalIndex: number) => void;
}

const PANTAI_VIEWER_PLATES: ViewerPlate[] = STORY_PLATES.map((plate) => ({
  index: plate.index,
  id: plate.src,
  src: plate.src,
  thumb: plate.thumb,
  alt: plate.alt,
  ratio: plate.ratio,
  frameCode: plate.frameCode,
  caption: plate.caption,
}));

const PANTAI_VIEWER_GROUPS: ViewerGroup[] = STORY_CHAPTERS.map((chapter) => ({
  id: chapter.id,
  title: chapter.title,
  plates: chapter.rows
    .flat()
    .map((plate) => PANTAI_VIEWER_PLATES[plate.index]),
}));

const PANTAI_THEME_VARS = {
  "--pv-bg": "#0c0d0b",
  "--pv-backdrop": "rgba(12, 13, 11, 0.98)",
  "--pv-ink": "#e3e1da",
  "--pv-ink-2": "rgba(227, 225, 218, 0.62)",
  "--pv-ink-3": "rgba(227, 225, 218, 0.42)",
  "--pv-rule": "rgba(227, 225, 218, 0.1)",
  "--pv-accent": "rgba(227, 225, 218, 0.72)",
  "--pv-print-edge": "rgba(227, 225, 218, 0.05)",
  "--pv-sheet-bg": "#0c0d0b",
  "--pv-sheet-surface": "#161715",
  "--pv-sheet-ink": "#f2f0ea",
  "--pv-sheet-ink-2": "rgba(227, 225, 218, 0.68)",
  "--pv-sheet-ink-3": "rgba(227, 225, 218, 0.44)",
  "--pv-sheet-rule": "rgba(227, 225, 218, 0.12)",
  "--pv-sheet-accent": "#e3e1da",
} as CSSProperties;

/**
 * Plain coastal darkroom viewer on `#0c0d0b` backed by the shared native `<dialog>`
 * PhotoViewer primitive: cross-fade only, dark contact sheet, and analytics hooks.
 */
export const Lightbox = ({
  activeImageIndex,
  setActiveImageIndex,
  isGridView,
  setIsGridView,
  onSyncPlateOnClose,
}: LightboxProps) => {
  const prevIndexRef = useRef<number | null>(null);
  const openedIndexRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeImageIndex !== null && prevIndexRef.current === null) {
      openedIndexRef.current = activeImageIndex;
      ptTrack.lightboxOpen(activeImageIndex, STORY_PLATES[activeImageIndex].src);
    } else if (activeImageIndex === null && prevIndexRef.current !== null) {
      ptTrack.lightboxClose();
    } else if (
      activeImageIndex !== null &&
      prevIndexRef.current !== null &&
      activeImageIndex !== prevIndexRef.current
    ) {
      ptTrack.lightboxImageChange(
        prevIndexRef.current,
        activeImageIndex,
        STORY_PLATES[activeImageIndex].src,
      );
    }
    prevIndexRef.current = activeImageIndex;
  }, [activeImageIndex]);

  useEffect(() => {
    if (activeImageIndex !== null) {
      ptTrack.lightboxToggleGrid(isGridView);
    }
  }, [isGridView, activeImageIndex]);

  const handleClose = useCallback(
    (finalIndex: number | null) => {
      const openedAt = openedIndexRef.current;
      openedIndexRef.current = null;
      setIsGridView(false);
      setActiveImageIndex(null);

      if (
        finalIndex !== null &&
        openedAt !== null &&
        finalIndex !== openedAt &&
        onSyncPlateOnClose
      ) {
        window.requestAnimationFrame(() => {
          onSyncPlateOnClose(finalIndex);
        });
      }
    },
    [onSyncPlateOnClose, setActiveImageIndex, setIsGridView],
  );

  return (
    <PhotoViewer
      plates={PANTAI_VIEWER_PLATES}
      groups={PANTAI_VIEWER_GROUPS}
      activeIndex={activeImageIndex}
      isSheetMode={isGridView}
      onChangeIndex={setActiveImageIndex}
      onToggleSheet={setIsGridView}
      onClose={handleClose}
      sheetSummary={`${STORY_PLATES.length} ${PANTAI_TIMOR_COPY.lightbox.sheetSummaryUnit}`}
      padCount={false}
      transitionStyle="crossfade"
      showEdgeArrows={false}
      sheetCellStyle="minimal"
      sheetTitleClassName={cormorant.className}
      themeVars={PANTAI_THEME_VARS}
      ariaLabels={{
        dialog: PANTAI_TIMOR_COPY.lightbox.aria.dialog,
        close: PANTAI_TIMOR_COPY.lightbox.aria.closeLightbox,
        prev: PANTAI_TIMOR_COPY.lightbox.aria.prevPhoto,
        next: PANTAI_TIMOR_COPY.lightbox.aria.nextPhoto,
        index: PANTAI_TIMOR_COPY.lightbox.aria.openGrid,
        plate: PANTAI_TIMOR_COPY.lightbox.aria.closeGrid,
      }}
    />
  );
};
