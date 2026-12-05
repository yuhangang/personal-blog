"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./HomeOpeningStage.module.scss";

interface HomeOpeningStageProps {
  headline: ReactNode;
  cover: ReactNode;
  intro: ReactNode;
}

export default function HomeOpeningStage({
  headline,
  cover,
  intro,
}: HomeOpeningStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const introSheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stageEl = stageRef.current;
    const introSheetEl = introSheetRef.current;
    if (!stageEl || !introSheetEl) return;

    const coverEl = stageEl.querySelector<HTMLElement>("[data-nav-cover]");

    const syncMetrics = () => {
      if (coverEl && coverEl.offsetHeight > 0) {
        stageEl.style.setProperty(
          "--stage-cover-height",
          `${coverEl.offsetHeight}px`
        );
      }
      if (introSheetEl.offsetHeight > 0) {
        stageEl.style.setProperty(
          "--stage-intro-height",
          `${introSheetEl.offsetHeight}px`
        );
      }
    };

    syncMetrics();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncMetrics)
        : null;
    if (resizeObserver) {
      if (coverEl) resizeObserver.observe(coverEl);
      resizeObserver.observe(introSheetEl);
    }

    const supportsScrollDriven =
      typeof window !== "undefined" &&
      Boolean(
        window.CSS?.supports?.(
          "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
        )
      );
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (supportsScrollDriven) {
      return () => {
        resizeObserver?.disconnect();
      };
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      if (reducedMotionQuery.matches) {
        stageEl.style.setProperty("--headline-progress", "0");
        return;
      }
      const maxScroll = Math.max(
        coverEl?.offsetHeight || window.innerHeight * 0.43,
        1
      );
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      stageEl.style.setProperty("--headline-progress", progress.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    reducedMotionQuery.addEventListener("change", onScroll);

    return () => {
      resizeObserver?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reducedMotionQuery.removeEventListener("change", onScroll);
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.stage}>
      {cover}

      <div ref={introSheetRef} className={styles.introSheet}>
        {intro}
      </div>

      <div className={styles.headlineLayer} aria-hidden="false">
        <div className={styles.headlineSticky}>
          <p className={styles.headline}>{headline}</p>
        </div>
      </div>
    </div>
  );
}
