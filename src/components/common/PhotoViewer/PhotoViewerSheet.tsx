"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { RevealImage } from "@/components/common/RevealImage/RevealImage";
import { warmImage } from "@/lib/imagePreload";
import type { ViewerGroup } from "./types";
import styles from "./PhotoViewer.module.scss";

interface PhotoViewerSheetProps {
  groups: ViewerGroup[];
  activeIndex: number;
  cellStyle: "framed" | "minimal";
  titleClassName?: string;
  onSelect: (index: number) => void;
}

export function PhotoViewerSheet({
  groups,
  activeIndex,
  cellStyle,
  titleClassName,
  onSelect,
}: PhotoViewerSheetProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const didAutoScrollRef = useRef(false);

  // Immediately center the currently viewed plate when entering Contact Sheet mode
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container || didAutoScrollRef.current) return;
    didAutoScrollRef.current = true;

    const currentCell = container.querySelector<HTMLElement>(
      '[aria-current="true"]',
    );
    if (!currentCell) return;

    currentCell.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: "instant" as ScrollBehavior,
    });
  }, []);

  // Keep auto-scroll flag reset on unmount
  useEffect(() => {
    return () => {
      didAutoScrollRef.current = false;
    };
  }, []);

  return (
    <div ref={scrollRef} className={styles.sheetScroll} data-lenis-prevent>
      <div className={styles.sheetInner}>
        {groups.map((group) => (
          <section
            key={group.id}
            className={styles.sheetGroup}
            aria-labelledby={`pv-sheet-${group.id}`}
          >
            <div className={styles.sheetGroupHeader}>
              <h2
                id={`pv-sheet-${group.id}`}
                className={`${styles.sheetGroupTitle} ${titleClassName ?? ""}`}
              >
                {group.tag && (
                  <span className={styles.sheetGroupTag}>{group.tag}</span>
                )}
                <span>{group.title}</span>
              </h2>
              {group.meta && (
                <span className={styles.sheetGroupMeta}>{group.meta}</span>
              )}
            </div>

            <div
              className={`${styles.sheetRow} ${
                cellStyle === "minimal" ? styles.sheetRowMinimal : ""
              }`}
            >
              {group.plates.map((plate) => {
                const isCurrent = plate.index === activeIndex;
                const label = plate.frameCode
                  ? `Plate ${plate.frameCode}: ${plate.location ? `${plate.location}, ` : ""}${plate.caption}`
                  : plate.caption;

                return (
                  <button
                    key={plate.id}
                    type="button"
                    className={`${styles.sheetCell} ${
                      cellStyle === "minimal" ? styles.sheetCellMinimal : ""
                    }`}
                    style={
                      {
                        "--plate-ratio": plate.ratio,
                      } as CSSProperties
                    }
                    aria-label={label}
                    aria-current={isCurrent ? "true" : undefined}
                    onPointerEnter={() =>
                      warmImage(plate.src, "100vw", { priority: "low" })
                    }
                    onFocus={() =>
                      warmImage(plate.src, "100vw", { priority: "low" })
                    }
                    onClick={() => onSelect(plate.index)}
                  >
                    <span className={styles.sheetThumbWrap}>
                      <RevealImage
                        src={plate.thumb}
                        alt={plate.alt}
                        fill
                        loading="lazy"
                        sizes="(min-width: 768px) 260px, 46vw"
                        className={styles.sheetImage}
                      />
                    </span>

                    {cellStyle === "framed" &&
                      (plate.frameCode || plate.location) && (
                        <span className={styles.sheetMeta}>
                          {plate.frameCode && (
                            <span className={styles.sheetNum}>
                              {plate.frameCode}
                            </span>
                          )}
                          {plate.location && (
                            <span className={styles.sheetLoc}>
                              {plate.location}
                            </span>
                          )}
                        </span>
                      )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
