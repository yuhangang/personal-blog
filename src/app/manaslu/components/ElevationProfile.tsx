"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { MANASLU_COPY, type ManasluDay, type ManasluDayId } from "../story";
import styles from "../manaslu.module.scss";

interface ElevationProfileProps {
  days: ManasluDay[];
  activeDayId: ManasluDayId | null;
  onSelectDay: (dayId: ManasluDayId) => void;
  onFocusPrologue?: () => void;
  scrollYProgress: MotionValue<number>;
  visibilityRange: [number, number];
  parallaxEnabled: boolean;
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
  scrollYProgress,
  visibilityRange = [0, 0.2],
  parallaxEnabled = false,
}: ElevationProfileProps) {
  const plotW = VIEW_W - PAD_L - PAD_R;
  const stepX = days.length > 1 ? plotW / (days.length - 1) : plotW;

  const [rangeStart, rangeEnd] = visibilityRange;
  const safeEnd = rangeEnd > rangeStart + 0.001 ? rangeEnd : rangeStart + 0.01;

  const headingX = useTransform(
    scrollYProgress,
    [rangeStart, safeEnd],
    [24, -20],
  );
  const chartX = useTransform(
    scrollYProgress,
    [rangeStart, safeEnd],
    [14, -14],
  );
  const ledgerX = useTransform(
    scrollYProgress,
    [rangeStart, safeEnd],
    [32, -10],
  );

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
        <span className={styles.prologueFolio}>{MANASLU_COPY.prologue.folio}</span>
        <span className={styles.prologueRegion}>
          {MANASLU_COPY.prologue.region}
        </span>
      </div>

      <motion.div
        className={styles.prologueTitleBlock}
        style={parallaxEnabled ? { x: headingX } : undefined}
      >
        <h2 className={styles.prologueHeading}>
          {MANASLU_COPY.prologue.heading}
        </h2>
        <p className={styles.prologueLead}>{MANASLU_COPY.prologue.lead}</p>
      </motion.div>

      {/* Crisp architectural contour line on warm paper */}
      <motion.div
        className={styles.prologueChartWrap}
        style={parallaxEnabled ? { x: chartX } : undefined}
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className={styles.profileSvg}
          role="img"
          aria-label={MANASLU_COPY.prologue.chartAriaLabel}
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
      </motion.div>

      <motion.ol
        className={styles.dayLedgerList}
        style={parallaxEnabled ? { x: ledgerX } : undefined}
      >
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
      </motion.ol>
    </div>
  );
}
