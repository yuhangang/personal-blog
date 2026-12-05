import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GALLERY_PROJECTS } from "@/config/gallery";
import HomeEssayPlate from "./HomeEssayPlate";
import styles from "./HomePhotography.module.scss";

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
          <h2 id="home-photography-heading" className={styles.title}>
            Photography
          </h2>
          <Link href="/gallery" className={styles.headerLink}>
            <span>Gallery</span>
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.platesLayout}>
          {featuredProject && (
            <HomeEssayPlate
              title={featuredProject.title}
              image={featuredProject.image}
              imagePosition={featuredProject.imagePosition}
              video={featuredProject.video}
              videoPillarbox={featuredProject.videoPillarbox}
              href={featuredProject.href}
              location={featuredProject.location}
              year={featuredProject.year}
              featured
            />
          )}

          <div className={styles.secondaryGrid}>
            {secondaryProjects.map((project) => (
              <HomeEssayPlate
                key={project.id}
                title={project.title}
                image={project.image}
                imagePosition={project.imagePosition}
                video={project.video}
                videoPillarbox={project.videoPillarbox}
                href={project.href}
                location={project.location}
                year={project.year}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
