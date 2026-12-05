"use client";

import type { AngkorChapter, AngkorChapterId } from "../story";
import styles from "../angkor.module.scss";

interface AngkorSitePlanProps {
  chapters: AngkorChapter[];
  activeChapterId: AngkorChapterId;
  onSelectChapter: (id: AngkorChapterId) => void;
  onFocusPrologue?: () => void;
}

/**
 * Prologue panel for the horizontal rail: architectural schematic of
 * Angkor Wat, Angkor Thom, and Jayatataka Baray above a 7-chapter ledger.
 */
export function AngkorSitePlan({
  chapters,
  activeChapterId,
  onSelectChapter,
  onFocusPrologue,
}: AngkorSitePlanProps) {
  return (
    <div className={styles.prologueInner}>
      <div className={styles.prologueTop}>
        <span className={styles.prologueFolio}>I — VII · 8–9 May 2025</span>
        <span className={styles.prologueRegion}>Siem Reap, Cambodia</span>
      </div>

      <div className={styles.prologueTitleBlock}>
        <h2 className={styles.prologueHeading}>Two Sanctuaries</h2>
        <p className={styles.prologueLead}>
          Angkor Wat at 06:14 first light, north across the moat into Angkor
          Thom and Bayon, out to the Jayatataka Baray, and back to the eastern
          gate at 17:42.
        </p>
      </div>

      <div className={styles.sitePlanFrame}>
        <svg
          viewBox="0 0 460 448"
          className={styles.sitePlanSvg}
          role="img"
          aria-labelledby="angkor-plan-title angkor-plan-desc"
        >
          <title id="angkor-plan-title">
            Architectural survey schematic of Angkor Wat, Angkor Thom, and
            Jayatataka Baray
          </title>
          <desc id="angkor-plan-desc">
            North-up line plan showing Angkor Wat with its western ponds and
            eastern gate at bottom, the north axial road to Angkor Thom and
            Bayon at center, the Royal Terrace to the northeast of Bayon, and
            the Jayatataka Baray reservoir at top right.
          </desc>

          {/* Subtle cartographic axis grid */}
          <line
            x1="224"
            y1="24"
            x2="224"
            y2="424"
            stroke="rgba(29, 26, 22, 0.08)"
            strokeDasharray="3 5"
          />
          <line
            x1="44"
            y1="186"
            x2="416"
            y2="186"
            stroke="rgba(29, 26, 22, 0.08)"
            strokeDasharray="3 5"
          />
          <line
            x1="44"
            y1="356"
            x2="416"
            y2="356"
            stroke="rgba(29, 26, 22, 0.08)"
            strokeDasharray="3 5"
          />

          {/* North arrow */}
          <g className={styles.planCompass} aria-hidden="true">
            <line
              x1="44"
              y1="58"
              x2="44"
              y2="34"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M40.5 39L44 33.5L47.5 39"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <text
              x="44"
              y="26"
              textAnchor="middle"
              fill="currentColor"
              fontSize="9"
              letterSpacing="0.16em"
              fontFamily="var(--font-kertas-sans)"
            >
              N
            </text>
          </g>

          {/* Jayatataka Baray */}
          <g aria-hidden="true">
            <rect
              x="318"
              y="62"
              width="108"
              height="32"
              fill="rgba(29, 26, 22, 0.035)"
              stroke="rgba(29, 26, 22, 0.34)"
              strokeWidth="1"
            />
            <rect
              x="366"
              y="72"
              width="12"
              height="12"
              fill="none"
              stroke="rgba(29, 26, 22, 0.42)"
              strokeWidth="0.9"
            />
          </g>

          {/* Route path */}
          <path
            d="M 176 356 L 224 382 L 244 356 L 224 260 L 224 186 L 266 146 L 298 186 L 340 120 L 372 78"
            fill="none"
            stroke="rgba(184, 82, 39, 0.38)"
            strokeWidth="1.15"
            strokeDasharray="3 4"
          />

          {/* Angkor Thom */}
          <g aria-hidden="true">
            <rect
              x="148"
              y="110"
              width="152"
              height="152"
              fill="none"
              stroke="rgba(29, 26, 22, 0.2)"
              strokeWidth="1"
            />
            <rect
              x="156"
              y="118"
              width="136"
              height="136"
              fill="rgba(29, 26, 22, 0.025)"
              stroke="rgba(29, 26, 22, 0.52)"
              strokeWidth="1.1"
            />
            <line
              x1="224"
              y1="110"
              x2="224"
              y2="262"
              stroke="rgba(29, 26, 22, 0.16)"
              strokeWidth="1"
            />
            <line
              x1="148"
              y1="186"
              x2="300"
              y2="186"
              stroke="rgba(29, 26, 22, 0.16)"
              strokeWidth="1"
            />
            <line
              x1="224"
              y1="146"
              x2="300"
              y2="146"
              stroke="rgba(29, 26, 22, 0.14)"
              strokeWidth="1"
            />
            <rect
              x="212"
              y="174"
              width="24"
              height="24"
              fill="rgba(29, 26, 22, 0.08)"
              stroke="rgba(29, 26, 22, 0.65)"
              strokeWidth="1.1"
            />
            <rect
              x="218"
              y="180"
              width="12"
              height="12"
              fill="none"
              stroke="rgba(29, 26, 22, 0.55)"
              strokeWidth="0.9"
            />
            <rect
              x="236"
              y="134"
              width="26"
              height="24"
              fill="none"
              stroke="rgba(29, 26, 22, 0.36)"
              strokeWidth="0.9"
            />
            <line
              x1="218"
              y1="254"
              x2="230"
              y2="254"
              stroke="rgba(29, 26, 22, 0.72)"
              strokeWidth="2"
            />
            <text
              x="148"
              y="102"
              fill="rgba(29, 26, 22, 0.62)"
              fontSize="9.5"
              letterSpacing="0.14em"
              fontFamily="var(--font-kertas-sans)"
            >
              ANGKOR THOM · 3×3 KM
            </text>
          </g>

          {/* Angkor Wat */}
          <g aria-hidden="true">
            <rect
              x="148"
              y="310"
              width="162"
              height="92"
              fill="none"
              stroke="rgba(29, 26, 22, 0.22)"
              strokeWidth="1"
            />
            <rect
              x="160"
              y="320"
              width="136"
              height="72"
              fill="rgba(29, 26, 22, 0.025)"
              stroke="rgba(29, 26, 22, 0.52)"
              strokeWidth="1.1"
            />
            <line
              x1="128"
              y1="356"
              x2="296"
              y2="356"
              stroke="rgba(29, 26, 22, 0.28)"
              strokeWidth="1"
            />
            <rect
              x="170"
              y="338"
              width="14"
              height="10"
              fill="rgba(184, 82, 39, 0.14)"
              stroke="rgba(29, 26, 22, 0.4)"
              strokeWidth="0.8"
            />
            <rect
              x="170"
              y="364"
              width="14"
              height="10"
              fill="none"
              stroke="rgba(29, 26, 22, 0.28)"
              strokeWidth="0.8"
            />
            <rect
              x="212"
              y="334"
              width="62"
              height="44"
              fill="none"
              stroke="rgba(29, 26, 22, 0.45)"
              strokeWidth="0.95"
            />
            <rect
              x="232"
              y="344"
              width="24"
              height="24"
              fill="rgba(29, 26, 22, 0.08)"
              stroke="rgba(29, 26, 22, 0.65)"
              strokeWidth="1"
            />
            <circle cx="244" cy="356" r="2" fill="rgba(29, 26, 22, 0.72)" />
            <circle cx="236" cy="348" r="1.2" fill="rgba(29, 26, 22, 0.5)" />
            <circle cx="252" cy="348" r="1.2" fill="rgba(29, 26, 22, 0.5)" />
            <circle cx="236" cy="364" r="1.2" fill="rgba(29, 26, 22, 0.5)" />
            <circle cx="252" cy="364" r="1.2" fill="rgba(29, 26, 22, 0.5)" />

            <text
              x="148"
              y="302"
              fill="rgba(29, 26, 22, 0.62)"
              fontSize="9.5"
              letterSpacing="0.14em"
              fontFamily="var(--font-kertas-sans)"
            >
              ANGKOR WAT · WEST AXIS
            </text>
          </g>

          {/* Interactive chapter nodes */}
          {chapters.map((chapter) => {
            const isActive = chapter.id === activeChapterId;
            const { x, y, labelX, labelY, align, shortName } = chapter.siteNode;
            const leaderX =
              align === "end"
                ? labelX + 5
                : align === "start"
                  ? labelX - 5
                  : labelX;
            const leaderY =
              align === "middle"
                ? labelY > y
                  ? labelY - 10
                  : labelY + 5
                : labelY - 3;

            return (
              <g
                key={chapter.id}
                className={`${styles.planNode} ${isActive ? styles.planNodeActive : ""}`}
                onClick={() => onSelectChapter(chapter.id)}
              >
                <line
                  x1={x}
                  y1={y}
                  x2={leaderX}
                  y2={leaderY}
                  stroke={
                    isActive
                      ? "rgba(184, 82, 39, 0.55)"
                      : "rgba(29, 26, 22, 0.2)"
                  }
                  strokeWidth="0.75"
                />
                {isActive && (
                  <circle
                    cx={x}
                    cy={y}
                    r="10"
                    fill="none"
                    stroke="#b85227"
                    strokeWidth="1"
                    opacity="0.45"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? 5 : 3.75}
                  fill={isActive ? "#b85227" : "#faf8f5"}
                  stroke={isActive ? "#b85227" : "#1d1a16"}
                  strokeWidth="1.2"
                />
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={align}
                  fill={isActive ? "#b85227" : "rgba(29, 26, 22, 0.78)"}
                  fontSize="9.5"
                  fontWeight={isActive ? 600 : 400}
                  fontFamily="var(--font-kertas-sans)"
                >
                  {chapter.roman} · {shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ol className={styles.chapterLedger} role="list">
        {chapters.map((chapter) => {
          const isActive = chapter.id === activeChapterId;
          return (
            <li key={chapter.id}>
              <button
                type="button"
                className={`${styles.ledgerBtn} ${isActive ? styles.ledgerBtnActive : ""}`}
                onClick={() => onSelectChapter(chapter.id)}
                onFocus={onFocusPrologue}
              >
                <span className={styles.ledgerRoman}>{chapter.roman}</span>
                <span className={styles.ledgerTitle}>{chapter.title}</span>
                <span className={styles.ledgerSanctuary}>
                  {chapter.sanctuary}
                </span>
                <span className={styles.ledgerArrow} aria-hidden="true">
                  ↗
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
