import { ArrowUpRight } from "lucide-react";
import KertasActionList, {
  type KertasActionItem,
} from "@/components/common/KertasActionList/KertasActionList";
import { EXPERIENCES, PROJECTS, RESUME_CONTACT } from "@/data/experience";
import styles from "./HomeIntro.module.scss";

const CURRENT_ROLE = EXPERIENCES[0];
const STUDIO_PROJECT =
  PROJECTS.find((project) => project.id === "pelbag-ai") ?? PROJECTS[0];

const HOME_SHORTCUTS: readonly KertasActionItem[] = [
  {
    title: "Gallery",
    subtitle: "Road reel and three long-form photographic essays",
    href: "/gallery",
  },
  {
    title: "Resume",
    subtitle: `${EXPERIENCES.length} roles, full stack, and printable A4 PDF`,
    href: "/resume",
  },
  {
    title: "About",
    subtitle: "Background, mountain trails, and what I focus on",
    href: "/about",
  },
  {
    title: STUDIO_PROJECT.name,
    subtitle: "Web development studio built with Next.js & Three.js",
    href: STUDIO_PROJECT.href,
    external: true,
  },
];

export default function HomeIntro() {
  return (
    <section
      id="intro"
      className={styles.section}
      aria-labelledby="home-intro-heading"
    >
      <div className={styles.inner}>
        <div className={styles.leadCol}>
          <p className={styles.kicker}>
            {RESUME_CONTACT.name} · {RESUME_CONTACT.location}
          </p>
          <h1 id="home-intro-heading" className={styles.heading}>
            Software engineer, mobile lead, and road photographer.
          </h1>
          <div className={styles.proseGroup}>
            <p className={styles.prose}>
              I lead the mobile team at {CURRENT_ROLE.company} across iOS,
              Android, and Flutter while owning data analytics and database
              operations. Over five-plus years I&apos;ve shipped production apps
              across healthcare, national logistics at POS Malaysia, and
              consumer media at Lumi News (700K+ downloads).
            </p>
            <p className={styles.prose}>
              Outside of day-to-day product engineering, I build web experiences
              through{" "}
              <a
                href={STUDIO_PROJECT.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.inlineLink}
              >
                {STUDIO_PROJECT.name}
              </a>{" "}
              and document mountain circuits, sandstone temples, and
              Malaysia&apos;s east coast with a camera.
            </p>
          </div>

          <dl className={styles.metaLedger}>
            <div className={styles.metaRow}>
              <dt className={styles.metaTerm}>Currently</dt>
              <dd className={styles.metaValue}>
                {CURRENT_ROLE.shortRole} at {CURRENT_ROLE.company}
              </dd>
            </div>
            <div className={styles.metaRow}>
              <dt className={styles.metaTerm}>Craft</dt>
              <dd className={styles.metaValue}>
                Flutter, iOS, Android, Next.js &amp; SQL
              </dd>
            </div>
            <div className={styles.metaRow}>
              <dt className={styles.metaTerm}>Studio</dt>
              <dd className={styles.metaValue}>
                <a
                  href={STUDIO_PROJECT.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.metaLink}
                >
                  <span>{STUDIO_PROJECT.displayUrl}</span>
                  <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" />
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <aside className={styles.shortcutsCol} aria-labelledby="shortcuts-heading">
          <div className={styles.shortcutsHeader}>
            <p id="shortcuts-heading" className={styles.shortcutsKicker}>
              Start Here · Shortcuts
            </p>
            <p className={styles.shortcutsNote}>
              Jump straight to a page, or scroll for previews below.
            </p>
          </div>
          <KertasActionList
            items={HOME_SHORTCUTS}
            theme="dark"
            className={styles.shortcutsList}
          />
        </aside>
      </div>
    </section>
  );
}
