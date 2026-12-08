"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { GALLERY_REEL } from "@/config/galleryReel";
import styles from "./HomeIntro.module.scss";

type PlaybackIntent = "auto" | "play" | "pause";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getAutoplayAllowed() {
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return false;
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  return !connection?.saveData;
}

export default function HomeIntroBackdrop() {
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(true);
  const [intent, setIntent] = useState<PlaybackIntent>("auto");
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const autoplayAllowed = useSyncExternalStore(
    subscribeReducedMotion,
    getAutoplayAllowed,
    () => false
  );

  const shouldPlay =
    inView && (intent === "play" || (intent === "auto" && autoplayAllowed));

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (shouldPlay) {
      video.muted = true;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldPlay]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      setIntent("pause");
      video.pause();
    } else {
      setIntent("play");
      video.muted = true;
      video.play().catch(() => {});
    }
  };

  return (
    <>
      <div ref={mediaRef} className={styles.media} aria-hidden="true">
        <div className={styles.mediaStage}>
          <Image
            src={GALLERY_REEL.poster}
            alt=""
            fill
            sizes="100vw"
            className={styles.poster}
          />
          <video
            ref={videoRef}
            className={`${styles.video} ${hasStarted ? styles.videoVisible : ""}`}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => {
              setIsPlaying(true);
              setHasStarted(true);
            }}
            onPause={() => setIsPlaying(false)}
          >
            {GALLERY_REEL.sources.map((source) => (
              <source
                key={source.src}
                src={source.src}
                type={source.type ?? "video/mp4"}
                media={source.media}
              />
            ))}
          </video>
        </div>
        <div className={styles.scrim} />
      </div>

      <button
        type="button"
        className={styles.playback}
        onClick={togglePlayback}
        aria-label={isPlaying ? "Pause background video" : "Play background video"}
      >
        {isPlaying ? (
          <Pause size={14} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Play
            size={14}
            strokeWidth={1.75}
            className={styles.playIcon}
            aria-hidden="true"
          />
        )}
      </button>
    </>
  );
}
