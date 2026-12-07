"use client";

import { useEffect } from "react";
import { getImageProps } from "next/image";

const MAX_DECODED_CACHE = 16;

/** Tracks `src|sizes` pairs whose preload request is in flight or completed. */
const warmedKeys = new Set<string>();

/** Tracks `src|sizes` pairs whose bitmap has finished loading/decoding. */
const decodedKeys = new Set<string>();

/** Bounded FIFO retention of decoded Image objects so bitmaps stay hot in RAM. */
const retainedImages: HTMLImageElement[] = [];

function cacheKey(src: string, sizes: string): string {
  return `${src}|${sizes}`;
}

export interface WarmImageOptions {
  priority?: "low" | "high";
}

/**
 * Checks whether a Next.js-optimized image candidate for `(src, sizes)` has
 * already finished loading and decoding in this session.
 */
export function isImageDecoded(src: string, sizes: string): boolean {
  return decodedKeys.has(cacheKey(src, sizes));
}

/**
 * Warms a Next.js-optimized image candidate (`/_next/image?...`) using
 * `getImageProps` so `<Image fill sizes={sizes} />` hits both the HTTP cache
 * and the browser's decoded bitmap cache immediately.
 *
 * Uses `fetchPriority = "low"` by default so background preloads never contend
 * with the active viewport or LCP image.
 */
export function warmImage(
  src: string,
  sizes: string,
  options?: WarmImageOptions,
): void {
  if (typeof window === "undefined" || !src) return;

  const key = cacheKey(src, sizes);
  if (warmedKeys.has(key)) return;
  warmedKeys.add(key);

  try {
    const { props } = getImageProps({
      src,
      alt: "",
      fill: true,
      sizes,
    });

    const img = new window.Image();
    img.decoding = "async";
    if ("fetchPriority" in img) {
      (img as HTMLImageElement & { fetchPriority: string }).fetchPriority =
        options?.priority ?? "low";
    }

    const markDecoded = () => {
      decodedKeys.add(key);
      retainedImages.push(img);
      if (retainedImages.length > MAX_DECODED_CACHE) {
        retainedImages.shift();
      }
    };

    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(markDecoded, markDecoded);
      } else {
        markDecoded();
      }
    };

    img.onerror = () => {
      warmedKeys.delete(key);
    };

    if (props.sizes) img.sizes = props.sizes;
    if (props.srcSet) img.srcset = props.srcSet;
    img.src = props.src;

    if (img.complete && img.naturalWidth > 0) {
      markDecoded();
    }
  } catch {
    warmedKeys.delete(key);
  }
}

export interface RailPreloadItem {
  src: string;
  sizes: string;
}

/**
 * Idle-schedules lookahead preloading along a horizontal photobook rail so
 * upcoming plates (`ahead`) and the immediately preceding plate (`behind`) are
 * fetched and decoded before they slide into view.
 */
export function useRailImagePreload(
  items: ReadonlyArray<RailPreloadItem>,
  activeIndex: number,
  options?: {
    ahead?: number;
    behind?: number;
    enabled?: boolean;
  },
): void {
  const ahead = options?.ahead ?? 3;
  const behind = options?.behind ?? 1;
  const enabled = options?.enabled ?? true;

  useEffect(() => {
    if (!enabled || items.length === 0 || typeof window === "undefined") {
      return;
    }

    const clamped = Math.min(items.length - 1, Math.max(0, activeIndex));
    const indices: number[] = [];

    // Prioritize forward reading direction first, then behind
    for (let step = 1; step <= ahead; step++) {
      if (clamped + step < items.length) {
        indices.push(clamped + step);
      }
    }
    for (let step = 1; step <= behind; step++) {
      if (clamped - step >= 0) {
        indices.push(clamped - step);
      }
    }
    // Also ensure the active index itself is warmed if jumping directly to it
    indices.unshift(clamped);

    const targets = indices.map((idx) => items[idx]);
    if (targets.length === 0) return;

    const run = () => {
      for (const item of targets) {
        warmImage(item.src, item.sizes, { priority: "low" });
      }
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(run, { timeout: 240 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = globalThis.setTimeout(run, 90);
    return () => globalThis.clearTimeout(timer);
  }, [items, activeIndex, ahead, behind, enabled]);
}
