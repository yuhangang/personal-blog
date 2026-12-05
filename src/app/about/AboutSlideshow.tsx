"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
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

const AUTO_ADVANCE_MS = 4500;

export default function AboutSlideshow({ slides }: AboutSlideshowProps) {
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const count = slides.length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [inView, count]);

  if (count === 0) return null;

  return (
    <div
      ref={rootRef}
      className={styles.slideshow}
      role="region"
      aria-roledescription="slideshow"
      aria-label="Photography slideshow"
    >
      {slides.map((slide, i) => {
        const isActive = i === index;
        return (
          <Link
            key={slide.id}
            href={slide.href}
            className={`${styles.slide} ${isActive ? styles.slideActive : ""}`}
            aria-hidden={!isActive}
            tabIndex={isActive ? 0 : -1}
            aria-label={`${slide.title}, ${slide.meta}`}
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
            <span className={styles.slideLabel}>
              {slide.title} · {slide.meta}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
