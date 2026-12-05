"use client";

import type { ManasluDay, ManasluDayId } from "../story";
import styles from "../manaslu.module.scss";

interface ElevationProfileProps {
  days: ManasluDay[];
  activeDayId: ManasluDayId | null;
  onSelectDay: (dayId: ManasluDayId) => void;
  onFocusPrologue?: () => void;
}

const VIEW_W = 580;
const VIEW_H = 132;
const PAD_L = 34;
const PAD_R = 46;
const PAD_T = 22;
const PAD_B = 26;
const MIN_M = 700;
const MAX_M = 5400;

function yForMeters(meters: number): number {
  const clamped = Math.min(MAX_M, Math.max(MIN_M, meters));
  const ratio = (clamped - MIN_M) / (MAX_M - MIN_M);
  return PAD_T + (1 - ratio) * (VIEW_H - PAD_T - PAD_B);
}

export function ElevationProfile({
  days,
  activeDayId,
  onSelectDay,
  onFocusPrologue,
}: ElevationProfileProps) {
  const plotW = VIEW_W - PAD_L - PAD_R;
  const stepX = days.length > 1 ? plotW / (days.length - 1) : plotW;

  const points = days.map((day, i) => {
    const x = PAD_L + i * stepX;
    const plotM =
      day.dayNumber === days.length ? day.elevationEndM : day.elevationPeakM;
    const y = yForMeters(plotM);
    return { day, plotM, x, y };
  });

  const polylinePoints = points
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const baselineY = VIEW_H - PAD_B;
  const summitY = yForMeters(5106);

  return (
    <div className={styles.prologueInner}>
      <div className={styles.prologueTop}>
        <span className={styles.prologueFolio}>01 — 10 · Oct 2024</span>
        <span className={styles.prologueRegion}>Gorkha &amp; Manang, Nepal</span>
      </div>

      <div className={styles.prologueTitleBlock}>
        <h2 className={styles.prologueHeading}>Route &amp; Elevation</h2>
        <p className={styles.prologueLead}>
          Ten days along the Budhi Gandaki, detouring to Pungyen Gompa before
          crossing Larkya La at 5,106 m.
        </p>
      </div>

      {/* Crisp architectural contour line on warm paper */}
      <div className={styles.prologueChartWrap}>
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className={styles.profileSvg}
          role="img"
          aria-label="Ten-day elevation contour of the Manaslu Circuit rising from 930 meters to 5,106 meters at Larkya La and descending to 1,860 meters at Dharapani"
        >
          <line
            x1={PAD_L}
            y1={summitY}
            x2={VIEW_W - PAD_R}
            y2={summitY}
            stroke="rgba(29, 26, 22, 0.14)"
            strokeDasharray="2 4"
          />
          <line
            x1={PAD_L}
            y1={baselineY}
            x2={VIEW_W - PAD_R}
            y2={baselineY}
            stroke="rgba(29, 26, 22, 0.18)"
          />

          <polyline
            points={polylinePoints}
            fill="none"
            stroke="#1d1a16"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {points.map(({ day, plotM, x, y }) => {
            const isSummit = day.dayNumber === 9;
            const isActive = day.id === activeDayId;
            const showElev =
              day.dayNumber === 1 ||
              day.dayNumber === 6 ||
              isSummit ||
              day.dayNumber === 10;

            return (
              <g key={day.id}>
                <circle
                  cx={x}
                  cy={y}
                  r={isSummit ? 3.2 : 2}
                  fill={isSummit ? "#1d1a16" : "rgba(29, 26, 22, 0.72)"}
                />
                {showElev && (
                  <text
                    x={day.dayNumber === 10 ? x + 8 : x}
                    y={day.dayNumber === 10 ? y + 3 : y - 9}
                    textAnchor={day.dayNumber === 10 ? "start" : "middle"}
                    fill={isSummit ? "#1d1a16" : "rgba(29, 26, 22, 0.62)"}
                    fontSize="9.5"
                    fontFamily="var(--font-kertas-sans)"
                  >
                    {plotM.toLocaleString()}m
                  </text>
                )}
                <text
                  x={x}
                  y={baselineY + 15}
                  textAnchor="middle"
                  fill={
                    isActive || isSummit
                      ? "#1d1a16"
                      : "rgba(29, 26, 22, 0.48)"
                  }
                  fontSize="9.5"
                  fontFamily="var(--font-kertas-sans)"
                >
                  {day.shortCode}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ol className={styles.dayLedgerList}>
        {days.map((day) => {
          const isActive = day.id === activeDayId;
          return (
            <li key={day.id}>
              <button
                type="button"
                className={`${styles.dayLedgerBtn} ${isActive ? styles.dayLedgerBtnActive : ""}`}
                onClick={() => onSelectDay(day.id)}
                onFocus={onFocusPrologue}
              >
                <span className={styles.dayLedgerCode}>
                  {String(day.dayNumber).padStart(2, "0")}
                </span>
                <span className={styles.dayLedgerRoute}>{day.title}</span>
                <span className={styles.dayLedgerElev}>
                  {day.elevationShort}
                </span>
                <span className={styles.dayLedgerArrow} aria-hidden="true">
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
