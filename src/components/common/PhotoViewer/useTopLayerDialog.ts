"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useLenis } from "@/components/common/SmoothScroll/SmoothScroll";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

let cachedCanTransitionDisplay: boolean | undefined;

/**
 * Runtime probe per modern-web-guidance (`animate-to-from-top-layer`):
 * Firefox 129+ parses `transition-behavior: allow-discrete` without actually
 * transitioning `display`, so we verify computed `display` stays `block` mid-transition.
 */
function canTransitionDisplay(): boolean {
  if (cachedCanTransitionDisplay !== undefined) {
    return cachedCanTransitionDisplay;
  }
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }

  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedCanTransitionDisplay = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedCanTransitionDisplay;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

interface UseTopLayerDialogOptions {
  isOpen: boolean;
  reduceMotion: boolean;
  /**
   * Optional interceptor for native cancel requests (Esc / mobile back gesture).
   * Return `true` to consume the cancel (e.g. reset zoom to 1× without closing).
   */
  onBeforeCancel?: () => boolean;
  /** Invoked once the native <dialog> actually finishes closing. */
  onNativeClose: () => void;
}

export function useTopLayerDialog({
  isOpen,
  reduceMotion,
  onBeforeCancel,
  onNativeClose,
}: UseTopLayerDialogOptions) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { lenis } = useLenis();
  const onBeforeCancelRef = useRef(onBeforeCancel);
  const onNativeCloseRef = useRef(onNativeClose);
  const reduceMotionRef = useRef(reduceMotion);

  useEffect(() => {
    onBeforeCancelRef.current = onBeforeCancel;
    onNativeCloseRef.current = onNativeClose;
    reduceMotionRef.current = reduceMotion;
  }, [onBeforeCancel, onNativeClose, reduceMotion]);

  const requestClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (dialog.hasAttribute("data-closing")) {
      dialog.removeAttribute("data-closing");
      dialog.close();
      return;
    }

    if (!reduceMotionRef.current && !supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: false });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise<void>((resolve) => {
            window.setTimeout(resolve, 420);
          }),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }

    if (dialog.open) {
      dialog.close();
    }
  }, []);

  // Sync open/closed state with native modal top layer + Lenis pause before paint
  useIsomorphicLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        dialog.showModal();
        const initialFocus = dialog.querySelector<HTMLElement>(
          "[data-pv-initial-focus]",
        );
        initialFocus?.focus({ preventScroll: true });
      }
      lenis?.stop();
    } else if (dialog.open) {
      dialog.removeAttribute("data-closing");
      dialog.close();
      lenis?.start();
    }
  }, [isOpen, lenis]);

  // Always resume Lenis if the dialog unmounts while open
  useEffect(() => {
    return () => {
      lenis?.start();
    };
  }, [lenis]);

  // Wire native `cancel` (Esc / back gesture) and `close` listeners
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      if (onBeforeCancelRef.current?.()) {
        event.preventDefault();
        return;
      }

      if (
        !reduceMotionRef.current &&
        !supportsTopLayerExit() &&
        !dialog.hasAttribute("data-closing")
      ) {
        event.preventDefault();
        void requestClose();
      }
    };

    const handleClose = () => {
      dialog.removeAttribute("data-closing");
      dialog.returnValue = "";
      lenis?.start();
      onNativeCloseRef.current();
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleClose);
    };
  }, [lenis, requestClose]);

  return {
    dialogRef,
    requestClose,
  };
}
