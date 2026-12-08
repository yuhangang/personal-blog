"use client";

import { motion, MotionValue } from "framer-motion";
import { Cormorant_Garamond } from "next/font/google";
import React from "react";
import { ptTrack } from "@/utils/ga-events";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PANTAI_TIMOR_COPY } from "../config";
import styles from "../pantai-timor.module.scss";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal"],
  display: "swap",
});

interface NavbarProps {
  pastCover: boolean;
  navTitleOpacity: MotionValue<number>;
  navRef: React.RefObject<HTMLDivElement | null>;
}

function RollLabel({ text }: { text: string }) {
  return (
    <span className={styles.rollClip}>
      <span className={styles.rollText}>{text}</span>
      <span className={styles.rollClone} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

/**
 * Top chrome only: the way back to /gallery and the title the hero heading
 * lands on. Matches Manaslu's architectural bar height, hairline divider, and
 * rolling link micro-interaction on Pantai Timor's dark coastal palette.
 */
export const Navbar = ({ pastCover, navTitleOpacity, navRef }: NavbarProps) => {
  return (
    <header
      className={`${styles.navbar} ${pastCover ? styles.navbarScrolled : ""}`}
    >
      <div className={styles["navbar-inner"]}>
        <div className={styles["nav-left"]}>
          <Link
            href="/gallery"
            className={`${styles["nav-back"]} ${styles.rollTrigger}`}
            aria-label={PANTAI_TIMOR_COPY.navbar.backToGallery}
            onClick={() => ptTrack.navClick("gallery")}
          >
            <ArrowLeft
              size={14}
              strokeWidth={1.5}
              className={styles["nav-back-icon"]}
              aria-hidden="true"
            />
            <span className={styles["nav-back-label"]}>
              <RollLabel text={PANTAI_TIMOR_COPY.navbar.gallery} />
            </span>
          </Link>
        </div>

        <div ref={navRef} className={styles["nav-center"]}>
          <motion.span
            aria-hidden="true"
            style={{ opacity: navTitleOpacity }}
            className={`${cormorant.className} ${styles["nav-title"]}`}
          >
            {PANTAI_TIMOR_COPY.navbar.title}
          </motion.span>
        </div>

        {/* Empty: balances the back link so the title stays centred. */}
        <div className={styles["nav-right"]} aria-hidden="true" />
      </div>
    </header>
  );
};
