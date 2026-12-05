"use client";

import { useEffect } from "react";
import { getImageProps } from "next/image";
import type { ViewerPlate } from "./types";

const warmedSrcKeys = new Set<string>();

/**
 * Warms Next.js-optimized image candidates (`/_next/image?...`) for adjacent
 * plates (N-1, N+1, N+2) using `getImageProps` so `<Image fill sizes="100vw" />`
 * hits the browser cache immediately on plate transitions.
 */
export function useAdjacentImagePreload(
  plates: ViewerPlate[],
  activeIndex: number | null,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled || activeIndex === null || typeof window === "undefined") {
      return;
    }

    const targets = [activeIndex + 1, activeIndex - 1, activeIndex + 2]
      .filter((idx) => idx >= 0 && idx < plates.length)
      .map((idx) => plates[idx]);

    if (targets.length === 0) return;

    const warm = () => {
      for (const plate of targets) {
        if (warmedSrcKeys.has(plate.src)) continue;
        warmedSrcKeys.add(plate.src);

        try {
          const { props } = getImageProps({
            src: plate.src,
            alt: "",
            fill: true,
            sizes: "100vw",
          });

          const img = new window.Image();
          img.decoding = "async";
          if (props.sizes) img.sizes = props.sizes;
          if (props.srcSet) img.srcset = props.srcSet;
          img.src = props.src;
        } catch {
          // Graceful no-op if an external image fails preload setup
        }
      }
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 220 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = globalThis.setTimeout(warm, 80);
    return () => globalThis.clearTimeout(timer);
  }, [plates, activeIndex, enabled]);
}
