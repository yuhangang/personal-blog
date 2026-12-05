import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  EXPERIENCES,
  PROJECTS,
  RESUME_CONTACT,
  SKILL_GROUPS,
} from "@/data/experience";
import styles from "./HomeWork.module.scss";

const FEATURED_ROLES = EXPERIENCES.slice(0, 3);
const EARLIER_ROLES = EXPERIENCES.slice(3);

export default function HomeWork() {
  const earlierNames = EARLIER_ROLES.map((item) => item.company).join(", ");

  return (
    <section
      id="work"
      className={styles.section}
      aria-labelledby="home-work-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.kicker}>
              <span className={styles.sectionIndex}>02</span>
              <span>Work &amp; Resume</span>
            </p>
            <h2 id="home-work-heading" className={styles.title}>
              Shipping mobile &amp; web products
            </h2>
            <p className={styles.lead}>
              Five-plus years across digital healthcare, national logistics, and
              consumer media — leading mobile teams and building web software.
            </p>
          </div>
          <Link href="/resume" className={styles.headerLink}>
            <span>Open full Resume</span>
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.grid}>
          <div className={styles.timelineCol}>
            <ol className={styles.roleList}>
              {FEATURED_ROLES.map((exp) => (
                <li key={exp.id} className={styles.roleRow}>
                  <div className={styles.roleTop}>
                    <h3 className={styles.company}>{exp.company}</h3>
                    <span className={styles.timeframe}>{exp.timeframe}</span>
                  </div>
                  <p className={styles.roleMeta}>
                    {exp.shortRole} · <span>{exp.domain}</span>
                  </p>
                  <p className={styles.roleSummary}>{exp.summary}</p>
                </li>
              ))}
            </ol>

            {EARLIER_ROLES.length > 0 && (
              <Link href="/resume" className={styles.earlierLink}>
                <span>
                  Plus {EARLIER_ROLES.length} earlier roles at {earlierNames}
                </span>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className={styles.sideCol}>
            <Link href="/resume" className={styles.resumeSheet}>
              <div className={styles.sheetTop}>
                <span className={styles.sheetKicker}>Resume · A4 PDF</span>
                <span className={styles.sheetTag}>Printable</span>
              </div>

              <div className={styles.sheetIdentity}>
                <p className={styles.sheetName}>{RESUME_CONTACT.name}</p>
                <p className={styles.sheetSubtitle}>
                  {RESUME_CONTACT.title} · {RESUME_CONTACT.subtitle}
                </p>
              </div>

              <dl className={styles.sheetFacts}>
                <div className={styles.sheetFactRow}>
                  <dt className={styles.sheetFactTerm}>Experience</dt>
                  <dd className={styles.sheetFactValue}>
                    {EXPERIENCES.length} roles · 2020–Present
                  </dd>
                </div>
                <div className={styles.sheetFactRow}>
                  <dt className={styles.sheetFactTerm}>Capabilities</dt>
                  <dd className={styles.sheetFactValue}>
                    {SKILL_GROUPS.length} tracks · Mobile, Data, DevOps, AI
                  </dd>
                </div>
              </dl>

              <span className={styles.sheetCta}>
                <span>Read Resume &amp; export PDF</span>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </Link>

            <div className={styles.projectsBlock}>
              <h3 className={styles.projectsHeading}>Selected Projects</h3>
              <ul className={styles.projectsList}>
                {PROJECTS.map((project) => (
                  <li key={project.id} className={styles.projectItem}>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.projectLink}
                    >
                      <div className={styles.projectText}>
                        <span className={styles.projectName}>
                          {project.name}
                        </span>
                        <span className={styles.projectDesc}>
                          {project.bullets[0]}
                        </span>
                      </div>
                      <span className={styles.projectArrow} aria-hidden="true">
                        <ArrowUpRight size={15} strokeWidth={1.75} />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
