"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { useLenis } from "@/components/common/SmoothScroll/SmoothScroll";
import styles from "./PageCover.module.scss";

interface PageCoverProps {
  src: string;
  alt: string;
  credit: string;
  ariaLabel: string;
  headline?: ReactNode;
  subtitle?: ReactNode;
  focal?: "penang" | "manaslu";
  stickyParallax?: boolean;
  immersive?: boolean;
  compact?: boolean;
  headerAlign?: "center" | "top-left";
  stickyHeader?: boolean;
  radialScrim?: boolean;
  scrollTargetId?: string;
  scrollLabel?: string;
}

export default function PageCover({
  src,
  alt,
  credit,
  ariaLabel,
  headline,
  subtitle,
  focal = "penang",
  stickyParallax = false,
  immersive = false,
  compact = false,
  headerAlign = "center",
  stickyHeader = false,
  radialScrim = false,
  scrollTargetId,
  scrollLabel = "Explore",
}: PageCoverProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { lenis } = useLenis();
  const isSticky = stickyParallax || immersive;
  const sectionClassName = [
    styles.coverSection,
    stickyParallax ? styles.coverSectionSticky : "",
    immersive ? styles.coverSectionImmersive : "",
    compact ? styles.coverSectionCompact : "",
    headerAlign === "top-left" ? styles.coverHeaderAlignTopLeft : "",
    stickyHeader ? styles.coverStickyHeader : "",
  ]
    .filter(Boolean)
    .join(" ");
  const imageClassName = `${styles.coverImage} ${
    focal === "manaslu" ? styles.focalManaslu : styles.focalPenang
  }`;
  const hasHeader = Boolean(headline || subtitle);

  useEffect(() => {
    if (!isSticky) return;
    const el = sectionRef.current;
    if (!el) return;

    // Native CSS Scroll-Driven Animations handle progress on the compositor thread
    // when supported; only attach the JS scroll listener as a fallback.
    const supportsScrollDriven =
      typeof window !== "undefined" &&
      Boolean(
        window.CSS?.supports?.(
          "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
        )
      );
    if (supportsScrollDriven) return;

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const maxScroll = stickyHeader
        ? Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1
          )
        : el.offsetHeight || window.innerHeight || 1;
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      el.style.setProperty("--cover-progress", progress.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isSticky, stickyHeader]);

  const handleScrollCue = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!scrollTargetId) return;
    const target = document.getElementById(scrollTargetId);
    if (!target) return;

    event.preventDefault();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const targetTop = target.getBoundingClientRect().top + window.scrollY;

    if (lenis && !prefersReducedMotion) {
      lenis.scrollTo(targetTop);
    } else {
      window.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      className={sectionClassName}
      aria-label={ariaLabel}
      data-nav-cover={stickyHeader ? "fixed" : isSticky ? "sticky" : ""}
    >
      <div className={styles.coverFrame}>
        <div className={styles.coverMedia}>
          <Image
            src={src}
            alt={alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className={imageClassName}
          />
        </div>
        <div className={styles.scrimTop} aria-hidden="true" />
        {(hasHeader || radialScrim) && (
          <div className={styles.scrimRadial} aria-hidden="true" />
        )}
        <div className={styles.scrimBottom} aria-hidden="true" />
        {isSticky && <div className={styles.coverDim} aria-hidden="true" />}
        <div className={styles.coverOverlay}>
          {hasHeader && (
            <div className={styles.coverHeader}>
              {headline && <p className={styles.coverHeadline}>{headline}</p>}
              {subtitle && <p className={styles.coverSubtitle}>{subtitle}</p>}
            </div>
          )}
          <div className={styles.coverBottomRow}>
            <span className={styles.coverCredit}>{credit}</span>
            {scrollTargetId && (
              <a
                href={`#${scrollTargetId}`}
                className={styles.scrollCue}
                onClick={handleScrollCue}
              >
                <span>{scrollLabel}</span>
                <ArrowDown size={14} strokeWidth={1.6} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
