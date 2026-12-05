import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ANGKOR_CHAPTERS, ANGKOR_PLATES } from "@/app/angkor/story";
import { MANASLU_DAYS, MANASLU_PLATES } from "@/app/manaslu/story";
import { STORY_CHAPTERS, STORY_PLATES } from "@/app/pantai-timor/story";
import { GALLERY_PROJECTS } from "@/config/gallery";
import { GALLERY_REEL } from "@/config/galleryReel";
import HomeEssayPlate from "./HomeEssayPlate";
import styles from "./HomePhotography.module.scss";

const ESSAY_META: Record<string, string> = {
  angkor: `${ANGKOR_PLATES.length} plates · ${ANGKOR_CHAPTERS.length} chapters`,
  manaslu: `${MANASLU_PLATES.length} plates · ${MANASLU_DAYS.length} days`,
  "pantai-timor": `${STORY_PLATES.length} plates · ${STORY_CHAPTERS.length} chapters`,
};

export default function HomePhotography() {
  const [featuredProject, ...secondaryProjects] = GALLERY_PROJECTS;

  return (
    <section
      id="photography"
      className={styles.section}
      aria-labelledby="home-photography-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.kicker}>
              <span className={styles.sectionIndex}>01</span>
              <span>Photography</span>
            </p>
            <h2 id="home-photography-heading" className={styles.title}>
              Stories from the road
            </h2>
            <p className={styles.lead}>
              Three sequenced photo essays built as full-screen photobooks —
              dawn temples in Siem Reap, ten days around Manaslu, and a coastal
              drive down Malaysia&apos;s east coast.
            </p>
          </div>
          <Link href="/gallery" className={styles.headerLink}>
            <span>Open Gallery</span>
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.platesLayout}>
          {featuredProject && (
            <HomeEssayPlate
              index={0}
              title={featuredProject.title}
              description={featuredProject.description}
              image={featuredProject.image}
              imagePosition={featuredProject.imagePosition}
              video={featuredProject.video}
              videoPillarbox={featuredProject.videoPillarbox}
              href={featuredProject.href}
              location={featuredProject.location}
              year={featuredProject.year}
              meta={ESSAY_META[featuredProject.id] ?? featuredProject.category}
              featured
            />
          )}

          <div className={styles.secondaryGrid}>
            {secondaryProjects.map((project, idx) => (
              <HomeEssayPlate
                key={project.id}
                index={idx + 1}
                title={project.title}
                description={project.description}
                image={project.image}
                imagePosition={project.imagePosition}
                video={project.video}
                videoPillarbox={project.videoPillarbox}
                href={project.href}
                location={project.location}
                year={project.year}
                meta={ESSAY_META[project.id] ?? project.category}
              />
            ))}
          </div>
        </div>

        <Link href="/gallery" className={styles.reelStrip}>
          <div className={styles.reelThumb} aria-hidden="true">
            <Image
              src={GALLERY_REEL.poster}
              alt=""
              fill
              loading="lazy"
              sizes="(max-width: 768px) calc(100vw - 40px), 240px"
              className={styles.reelThumbImg}
            />
          </div>
          <div className={styles.reelCopy}>
            <p className={styles.reelKicker}>Gallery · Road Reel &amp; Index</p>
            <h3 className={styles.reelTitle}>
              Watch the road reel &amp; browse every series
            </h3>
            <p className={styles.reelDesc}>
              Opens on looping touge mountain-road footage before leading into
              all three photographic archives.
            </p>
          </div>
          <span className={styles.reelAction}>
            <span>Enter Gallery</span>
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </Link>
      </div>
    </section>
  );
}
