"use client";

import { useCallback, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "./about.module.scss";

export interface AboutSlide {
  id: string;
  src: string;
  alt: string;
  title: string;
  meta: string;
  href: string;
}

interface AboutSlideshowProps {
  slides: readonly AboutSlide[];
}

export default function AboutSlideshow({ slides }: AboutSlideshowProps) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const step = useCallback(
    (delta: -1 | 1) => {
      if (count <= 1) return;
      setIndex((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  };

  if (count === 0) return null;

  const activeSlide = slides[index] ?? slides[0];
  const formattedIndex = String(index + 1).padStart(2, "0");
  const formattedCount = String(count).padStart(2, "0");

  return (
    <div
      className={styles.slideshowShell}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photography highlights"
      onKeyDown={handleKeyDown}
    >
      <div className={styles.slideshow}>
        {slides.map((slide, i) => {
          const isActive = i === index;
          return (
            <Link
              key={slide.id}
              href={slide.href}
              className={`${styles.slide} ${isActive ? styles.slideActive : ""}`}
              aria-hidden={!isActive}
              tabIndex={isActive ? 0 : -1}
              aria-label={`Open ${slide.title} (${slide.meta})`}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                loading={i === 0 ? "eager" : "lazy"}
                sizes="(min-width: 1600px) 1000px, (min-width: 1025px) calc(100vw - 360px), calc(100vw - 40px)"
                className={styles.slideImage}
              />
              <div className={styles.slideScrim} aria-hidden="true" />
            </Link>
          );
        })}

        <div className={styles.slideFooter}>
          <Link href={activeSlide.href} className={styles.slideMetaLink}>
            <span>
              {activeSlide.title} · {activeSlide.meta}
            </span>
            <ArrowRight size={14} strokeWidth={1.65} aria-hidden="true" />
          </Link>

          {count > 1 && (
            <div className={styles.slideControls}>
              <span className={styles.slideCounter} aria-live="polite">
                {formattedIndex} / {formattedCount}
              </span>
              <button
                type="button"
                className={styles.slideControlBtn}
                onClick={() => step(-1)}
                aria-label="Previous photograph"
              >
                <ArrowLeft size={16} strokeWidth={1.65} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.slideControlBtn}
                onClick={() => step(1)}
                aria-label="Next photograph"
              >
                <ArrowRight size={16} strokeWidth={1.65} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
