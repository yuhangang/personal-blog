"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./HomePhotography.module.scss";

export interface HomeEssayPlateProps {
  index: number;
  title: string;
  description: string;
  image: string;
  imagePosition?: string;
  video?: string;
  videoPillarbox?: number;
  href: string;
  location: string;
  year: string;
  meta: string;
  featured?: boolean;
}

export default function HomeEssayPlate({
  index,
  title,
  description,
  image,
  imagePosition,
  video,
  videoPillarbox,
  href,
  location,
  year,
  meta,
  featured = false,
}: HomeEssayPlateProps) {
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const seriesCode = String(index + 1).padStart(2, "0");
  const mediaStyle = imagePosition
    ? ({ "--media-position": imagePosition } as CSSProperties)
    : undefined;
  const videoStyle = videoPillarbox
    ? ({ "--video-pillarbox": videoPillarbox } as CSSProperties)
    : undefined;

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!videoRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    videoRef.current.play().catch(() => {});
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (!videoRef.current) return;
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
  };

  return (
    <Link
      href={href}
      className={`${styles.plateLink} ${featured ? styles.plateFeatured : styles.plateSecondary}`}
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
            <div className={styles.plateScrim} />
          </div>
          <p className={styles.plateCredit}>
            {location} · {year}
          </p>
        </div>

        <div
          className={`${styles.plateCaption} ${featured ? styles.captionWide : styles.captionCompact}`}
        >
          <div className={styles.captionHeading}>
            <p className={styles.plateKicker}>
              <span className={styles.plateIndex}>{seriesCode}</span>
              <span>{meta}</span>
            </p>
            <h3 className={styles.plateTitle}>{title}</h3>
          </div>

          <div className={styles.captionBody}>
            <p className={styles.plateDescription}>{description}</p>
            <span className={styles.plateCta}>
              <span>Open essay</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
