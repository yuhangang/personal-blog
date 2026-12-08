import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EXPERIENCES, PROJECTS, RESUME_CONTACT } from "@/data/experience";
import HomeIntroBackdrop from "./HomeIntroBackdrop";
import styles from "./HomeIntro.module.scss";

const CURRENT_ROLE = EXPERIENCES[0];
const STUDIO_PROJECT =
  PROJECTS.find((project) => project.id === "pelbag-ai") ?? PROJECTS[0];

export default function HomeIntro() {
  return (
    <section
      id="intro"
      className={styles.section}
      aria-labelledby="home-intro-heading"
    >
      <HomeIntroBackdrop />

      <div className={styles.inner}>
        <h1 id="home-intro-heading" className={styles.name}>
          {RESUME_CONTACT.name}
        </h1>

        <div className={styles.proseGroup}>
          <p className={styles.prose}>
            I&apos;m a software engineer in Kuala Lumpur. Day to day I lead the
            mobile team at {CURRENT_ROLE.company}, and build web projects at{" "}
            <a
              href={STUDIO_PROJECT.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
            >
              {STUDIO_PROJECT.name}
            </a>{" "}
            on the side.
          </p>
          <p className={styles.prose}>
            When I&apos;m not working, I&apos;d rather be out hiking, on a
            drive, or taking photos on a trip.
          </p>
        </div>

        <nav className={styles.links} aria-label="Quick links">
          <Link href="/gallery" className={styles.link}>
            Gallery
          </Link>
          <Link href="/resume" className={styles.link}>
            Resume
          </Link>
          <Link href="/about" className={styles.link}>
            About
          </Link>
          <a
            href={`mailto:${RESUME_CONTACT.portfolioEmail}`}
            className={styles.link}
          >
            <span>{RESUME_CONTACT.portfolioEmail}</span>
            <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </section>
  );
}
