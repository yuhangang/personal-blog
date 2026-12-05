import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { RESUME_CONTACT } from "@/data/experience";
import { calculateAge } from "@/utils/date";
import styles from "./HomeAboutPreview.module.scss";

const INTERESTS = [
  "Photography",
  "Hiking",
  "Road Trips",
  "Mobile & Web",
] as const;

export default function HomeAboutPreview() {
  const age = calculateAge("1998-01-06");

  return (
    <section
      id="about-preview"
      className={styles.section}
      aria-labelledby="home-about-heading"
    >
      <div className={styles.inner}>
        <Link href="/about" className={styles.photoLink}>
          <div className={styles.photoFrame}>
            <Image
              src="/images/about-cover.webp"
              alt="Yu Hang Ang standing with trekking poles and a backpack on a stone trail beside a waterfall at the Manaslu Circuit, Nepal"
              fill
              loading="lazy"
              sizes="(min-width: 1600px) 660px, (min-width: 1025px) calc(52vw - 48px), calc(100vw - 40px)"
              className={styles.photoImage}
            />
            <div className={styles.photoScrim} aria-hidden="true" />
            <p className={styles.photoCredit}>
              Manaslu Circuit, Nepal · Oct 2024
            </p>
          </div>
        </Link>

        <div className={styles.copyCol}>
          <p className={styles.kicker}>
            <span className={styles.sectionIndex}>03</span>
            <span>About</span>
          </p>
          <h2 id="home-about-heading" className={styles.title}>
            Behind the screen
          </h2>
          <p className={styles.prose}>
            I&apos;m {age}, living in Kuala Lumpur. Most weeks are split between
            leading mobile engineering at BookDoc, building side projects on the
            web, and planning the next mountain trail or east-coast drive.
          </p>

          <div className={styles.interestsBar}>
            <span className={styles.interestsLabel}>Interests</span>
            <ul className={styles.interestsList}>
              {INTERESTS.map((interest) => (
                <li key={interest} className={styles.interestsItem}>
                  {interest}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.actions}>
            <Link href="/about" className={styles.primaryLink}>
              <span>Read full About page</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <a
              href={`mailto:${RESUME_CONTACT.portfolioEmail}`}
              className={styles.secondaryLink}
            >
              <span>{RESUME_CONTACT.portfolioEmail}</span>
              <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
