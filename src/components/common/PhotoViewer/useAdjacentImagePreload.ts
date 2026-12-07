"use client";

import { useEffect } from "react";
import { warmImage } from "@/lib/imagePreload";
import type { ViewerPlate } from "./types";

/**
 * Warms Next.js-optimized image candidates (`/_next/image?...`) for adjacent
 * plates (N+1, N-1, N+2, N-2) with low fetch priority and async bitmap decode
 * so `<Image fill sizes="100vw" />` paints immediately on plate transitions.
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

    const targets = [
      activeIndex + 1,
      activeIndex - 1,
      activeIndex + 2,
      activeIndex - 2,
    ]
      .filter((idx) => idx >= 0 && idx < plates.length)
      .map((idx) => plates[idx]);

    if (targets.length === 0) return;

    const warm = () => {
      for (const plate of targets) {
        warmImage(plate.src, "100vw", { priority: "low" });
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
