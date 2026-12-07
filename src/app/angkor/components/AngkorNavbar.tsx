"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ANGKOR_COPY, type AngkorSurface } from "../story";
import styles from "../angkor.module.scss";

interface AngkorNavbarProps {
  pastCover: boolean;
  surface: AngkorSurface;
  activeChapterRoman: string;
}

export function AngkorNavbar({
  pastCover,
  surface,
  activeChapterRoman,
}: AngkorNavbarProps) {
  const toneClass = !pastCover
    ? styles.navbarCover
    : surface === "dark"
      ? styles.navbarDark
      : styles.navbarLight;

  return (
    <header className={`${styles.navbar} ${toneClass}`}>
      <div className={styles.navbarInner}>
        <div className={styles.navLeft}>
          <Link
            href="/gallery"
            className={styles.navAction}
            aria-label={ANGKOR_COPY.navbar.backAriaLabel}
          >
            <ArrowLeft
              size={14}
              strokeWidth={1.6}
              className={styles.navBackIcon}
              aria-hidden="true"
            />
            <span className={styles.navBackLabel}>
              {ANGKOR_COPY.navbar.backLabel}
            </span>
          </Link>
        </div>

        <div className={styles.navCenter}>
          <span
            aria-hidden="true"
            className={`${styles.navTitle} ${pastCover ? styles.navTitleVisible : ""}`}
          >
            {ANGKOR_COPY.navbar.title}
            <span className={styles.navChapterBadge}>
              · {activeChapterRoman}
            </span>
          </span>
        </div>

        <div className={styles.navRight} aria-hidden="true" />
      </div>
    </header>
  );
}
