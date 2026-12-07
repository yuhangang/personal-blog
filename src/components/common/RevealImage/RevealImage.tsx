"use client";

import Image, { type ImageProps } from "next/image";
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from "react";
import { isImageDecoded } from "@/lib/imagePreload";
import styles from "./RevealImage.module.scss";

type RevealState = "loading" | "loaded" | "cached";

/**
 * Drop-in `next/image` wrapper for non-LCP gallery and photobook photographs
 * that smoothly fades in newly decoded images while painting already-cached
 * images immediately with zero flash.
 *
 * Only controls `opacity` via `[data-reveal]`, so parent hover `transform`
 * rules and target opacities (e.g. `opacity: 0.8` on grid cards) remain intact.
 */
export function RevealImage({
  className,
  onLoad,
  onError,
  src,
  sizes,
  ...rest
}: ImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const srcKey = typeof src === "string" ? src : "";
  const sizesKey = sizes ?? "";

  const [state, setState] = useState<RevealState>(() =>
    srcKey && isImageDecoded(srcKey, sizesKey) ? "cached" : "loading",
  );

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setState("cached");
    }
  }, [srcKey]);

  const handleLoad = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      setState((prev) => (prev === "cached" ? prev : "loaded"));
      onLoad?.(e);
    },
    [onLoad],
  );

  const handleError = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      setState("loaded");
      onError?.(e);
    },
    [onError],
  );

  return (
    <Image
      ref={imgRef}
      src={src}
      sizes={sizes}
      className={className ? `${styles.img} ${className}` : styles.img}
      data-reveal={state}
      onLoad={handleLoad}
      onError={handleError}
      {...rest}
    />
  );
}
