"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MANASLU_COPY } from "../story";
import styles from "../manaslu.module.scss";

interface ManasluNavbarProps {
  pastCover: boolean;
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

export function ManasluNavbar({ pastCover }: ManasluNavbarProps) {
  return (
    <header
      className={`${styles.navbar} ${pastCover ? styles.navbarLight : styles.navbarDark}`}
    >
      <div className={styles.navbarInner}>
        <div className={styles.navLeft}>
          <Link
            href="/gallery"
            className={`${styles.navAction} ${styles.rollTrigger}`}
            aria-label={MANASLU_COPY.navbar.backAriaLabel}
          >
            <ArrowLeft
              size={14}
              strokeWidth={1.5}
              className={styles.navBackIcon}
              aria-hidden="true"
            />
            <span className={styles.navBackLabel}>
              <RollLabel text={MANASLU_COPY.navbar.backLabel} />
            </span>
          </Link>
        </div>

        <div className={styles.navCenter}>
          <span
            aria-hidden="true"
            className={`${styles.navTitle} ${pastCover ? styles.navTitleVisible : ""}`}
          >
            {MANASLU_COPY.navbar.title}
          </span>
        </div>

        <div className={styles.navRight} aria-hidden="true" />
      </div>
    </header>
  );
}
