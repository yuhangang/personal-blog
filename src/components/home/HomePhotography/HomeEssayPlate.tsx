"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./HomePhotography.module.scss";

const HOVER_INTENT_MS = 140;

export interface HomeEssayPlateProps {
  title: string;
  image: string;
  imagePosition?: string;
  video?: string;
  videoPillarbox?: number;
  href: string;
  location: string;
  year: string;
  featured?: boolean;
}

export default function HomeEssayPlate({
  title,
  image,
  imagePosition,
  video,
  videoPillarbox,
  href,
  location,
  year,
  featured = false,
}: HomeEssayPlateProps) {
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const mediaStyle = imagePosition
    ? ({ "--media-position": imagePosition } as CSSProperties)
    : undefined;
  const videoStyle = videoPillarbox
    ? ({ "--video-pillarbox": videoPillarbox } as CSSProperties)
    : undefined;

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (!videoRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      setIsHovered(true);
      videoRef.current?.play().catch(() => {});
    }, HOVER_INTENT_MS);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsHovered(false);
    if (!videoRef.current) return;
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
  };

  return (
    <Link
      href={href}
      className={styles.plateLink}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <article className={styles.plateArticle}>
        <div
          className={`${styles.plateFrame} ${featured ? styles.frameWide : styles.frameStandard}`}
        >
          <div className={styles.plateMedia} style={mediaStyle} aria-hidden="true">
            <Image
              src={image}
              alt=""
              fill
              loading="lazy"
              sizes={
                featured
                  ? "(min-width: 1600px) 1320px, (min-width: 1200px) 1120px, calc(100vw - 40px)"
                  : "(min-width: 1600px) 644px, (min-width: 769px) calc(50vw - 56px), calc(100vw - 40px)"
              }
              className={styles.plateImage}
            />
            {video && (
              <video
                ref={videoRef}
                src={video}
                style={videoStyle}
                className={`${styles.plateVideo} ${isHovered ? styles.plateVideoVisible : ""}`}
                muted
                loop
                playsInline
                preload="none"
              />
            )}
          </div>
        </div>

        <div className={styles.plateCaption}>
          <div className={styles.captionTitleGroup}>
            <h3
              className={`${styles.plateTitle} ${featured ? styles.plateTitleFeatured : ""}`}
            >
              {title}
            </h3>
            <p className={styles.plateMeta}>
              {location} · {year}
            </p>
          </div>
          <span className={styles.plateArrow} aria-hidden="true">
            <ArrowRight size={16} strokeWidth={1.6} />
          </span>
        </div>
      </article>
    </Link>
  );
}
