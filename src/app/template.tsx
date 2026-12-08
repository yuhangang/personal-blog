"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useTransition } from "@/context/TransitionContext";

export default function Template({ children }: { children: React.ReactNode }) {
  const { shouldAnimate } = useTransition();
  const prefersReducedMotion = useReducedMotion();
  const pathname = usePathname();
  // Routes with bespoke full-bleed covers or photobook shells own their own
  // entrance choreography; wrapping them in an opacity/y fade causes a light
  // body flash and fights their cover transition.
  const disableRouteTransition =
    pathname === "/gallery" ||
    pathname === "/terengganu" ||
    pathname === "/pantai-timor" ||
    pathname === "/manaslu" ||
    pathname === "/angkor";

  if (disableRouteTransition) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={shouldAnimate && !prefersReducedMotion ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{
        ease: [0.16, 1, 0.3, 1],
        duration: prefersReducedMotion ? 0 : 0.28,
      }}
    >
      {children}
    </motion.div>
  );
}
