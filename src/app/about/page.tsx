import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ANGKOR_PLATES } from "@/app/angkor/story";
import { MANASLU_PLATES } from "@/app/manaslu/story";
import { STORY_PLATES } from "@/app/pantai-timor/story";
import KertasActionList from "@/components/common/KertasActionList/KertasActionList";
import PageCover from "@/components/common/PageCover/PageCover";
import { EXPERIENCES, PROJECTS, RESUME_CONTACT } from "@/data/experience";
import { calculateAge } from "@/utils/date";
import AboutSlideshow, { type AboutSlide } from "./AboutSlideshow";
import styles from "./about.module.scss";

const CURRENT_ROLE = EXPERIENCES[0];
const STUDIO_PROJECT =
  PROJECTS.find((project) => project.id === "pelbag-ai") ?? PROJECTS[0];

const EXPERIENCE_TAG: Record<string, string> = {
  bookdoc: "Digital healthcare",
  "pos-malaysia": "National logistics",
  "lumi-news": "Consumer media",
  snappymob: "Enterprise mobile",
  "artisan-it": "Clinic inventory",
  fehux: "Live commerce",
};

const pickManaslu = (id: string) =>
  MANASLU_PLATES.find((p) => p.id === id) ?? MANASLU_PLATES[0];
const pickAngkor = (id: string) =>
  ANGKOR_PLATES.find((p) => p.id === id) ?? ANGKOR_PLATES[0];
const pickPantai = (filename: string) =>
  STORY_PLATES.find((p) => p.src.endsWith(filename)) ?? STORY_PLATES[0];

const BEYOND_SLIDES: readonly AboutSlide[] = [
  (() => {
    const p = pickManaslu("DSC02832");
    return {
      id: "manaslu-1",
      src: p.src,
      alt: p.alt,
      title: "Manaslu",
      meta: "Nepal · 2024",
      href: "/manaslu",
    };
  })(),
  (() => {
    const p = pickAngkor("DSC06592");
    return {
      id: "angkor-1",
      src: p.src,
      alt: p.alt,
      title: "Angkor",
      meta: "Cambodia · 2025",
      href: "/angkor",
    };
  })(),
  (() => {
    const p = pickPantai("DSC00756_2.JPG");
    return {
      id: "pantai-1",
      src: p.src,
      alt: p.alt,
      title: "Pantai Timor",
      meta: "Malaysia · 2026",
      href: "/pantai-timor",
    };
  })(),
  (() => {
    const p = pickManaslu("DSC04199");
    return {
      id: "manaslu-2",
      src: p.src,
      alt: p.alt,
      title: "Manaslu",
      meta: "Nepal · 2024",
      href: "/manaslu",
    };
  })(),
  (() => {
    const p = pickAngkor("DSC06583");
    return {
      id: "angkor-2",
      src: p.src,
      alt: p.alt,
      title: "Angkor",
      meta: "Cambodia · 2025",
      href: "/angkor",
    };
  })(),
  (() => {
    const p = pickPantai("DSC00052.jpg");
    return {
      id: "pantai-2",
      src: p.src,
      alt: p.alt,
      title: "Pantai Timor",
      meta: "Malaysia · 2026",
      href: "/pantai-timor",
    };
  })(),
];

const ABOUT_ACTIONS = [
  {
    title: "Resume PDF",
    subtitle: "Downloadable ISO A4 version of my full work history",
    href: "/resume/pdf",
    external: true,
  },
  {
    title: STUDIO_PROJECT.name,
    subtitle: "My web development agency",
    href: STUDIO_PROJECT.href,
    external: true,
  },
  {
    title: "Email",
    subtitle: RESUME_CONTACT.portfolioEmail,
    href: `mailto:${RESUME_CONTACT.portfolioEmail}`,
    external: true,
  },
] as const;

export const viewport: Viewport = {
  themeColor: "#000000",
};

export const metadata: Metadata = {
  title: "About | Yu Hang Ang",
  description:
    "About Yu Hang Ang, software engineer based in Kuala Lumpur, Malaysia.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About | Yu Hang Ang",
    description:
      "About Yu Hang Ang, software engineer based in Kuala Lumpur, Malaysia.",
    url: "/about",
    images: ["https://cdn.yuhangang.com/images/about-cover.webp"],
  },
};

export default function AboutPage() {
  const age = calculateAge("1998-01-06");

  return (
    <main className={styles.page} data-theme="dark">
      <PageCover
        src="https://cdn.yuhangang.com/images/about-cover.webp"
        alt="Yu Hang Ang standing with trekking poles and a backpack on a stone trail beside a waterfall at the Manaslu Circuit, Nepal"
        credit="Manaslu Circuit, Nepal · Oct 2024"
        ariaLabel="Profile cover"
        focal="manaslu"
        stickyParallax
      />

      <section
        id="about-story"
        className={styles.heroStory}
        aria-labelledby="about-story-heading"
      >
        <div className={styles.heroStoryInner}>
          <div className={styles.heroStoryBody}>
            <p className={styles.storyKicker}>About · {RESUME_CONTACT.name}</p>
            <h1 id="about-story-heading" className={styles.headline}>
              Building for mobile and the web.
            </h1>

            <div className={styles.proseGroup}>
              <p className={styles.lead}>
                I&apos;m {age}, based in Kuala Lumpur. I lead the mobile team
                at {CURRENT_ROLE.company} across iOS, Android, and Flutter, and
                work on web projects at{" "}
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
                Before {CURRENT_ROLE.company}, I built apps and backend systems
                at POS Malaysia, Lumi News, and Snappymob, spanning digital
                healthcare, national logistics, consumer media, and enterprise
                software.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.sheet}>
        <section
          id="about-experience"
          className={styles.section}
          aria-labelledby="about-experience-heading"
        >
          <div className={styles.sectionGrid}>
            <div className={styles.sectionRail}>
              <h2 id="about-experience-heading" className={styles.sectionKicker}>
                <span className={styles.sectionIndex}>01</span>
                <span>Experience</span>
              </h2>
              <Link href="/resume" className={styles.railLink}>
                <span>Full resume</span>
                <ArrowRight size={14} strokeWidth={1.65} aria-hidden="true" />
              </Link>
            </div>

            <div className={styles.sectionBody}>
              <ol className={styles.timeline}>
                {EXPERIENCES.map((exp) => (
                  <li key={exp.id} className={styles.timelineRow}>
                    <span className={styles.timelinePeriod}>
                      {exp.timeframe}
                    </span>
                    <div className={styles.timelineHeader}>
                      <h3 className={styles.timelineCompany}>{exp.company}</h3>
                      <span className={styles.timelineRole}>
                        {exp.shortRole}
                      </span>
                    </div>
                    <span className={styles.timelineTag}>
                      {EXPERIENCE_TAG[exp.id] ?? exp.domain}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section
          id="about-beyond"
          className={styles.section}
          aria-labelledby="about-beyond-heading"
        >
          <div className={styles.sectionGrid}>
            <div className={styles.sectionRail}>
              <h2 id="about-beyond-heading" className={styles.sectionKicker}>
                <span className={styles.sectionIndex}>02</span>
                <span>Beyond Work</span>
              </h2>
              <Link href="/gallery" className={styles.railLink}>
                <span>Gallery</span>
                <ArrowRight size={14} strokeWidth={1.65} aria-hidden="true" />
              </Link>
            </div>

            <div className={styles.sectionBody}>
              <AboutSlideshow slides={BEYOND_SLIDES} />
            </div>
          </div>
        </section>

        <section
          id="about-links"
          className={styles.section}
          aria-labelledby="about-links-heading"
        >
          <div className={styles.sectionGrid}>
            <div className={styles.sectionRail}>
              <h2 id="about-links-heading" className={styles.sectionKicker}>
                <span className={styles.sectionIndex}>03</span>
                <span>Get in Touch</span>
              </h2>
              <p className={styles.railNote}>Direct links &amp; studio</p>
            </div>

            <div className={styles.sectionBody}>
              <KertasActionList
                items={ABOUT_ACTIONS}
                theme="dark"
                className={styles.actionList}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
