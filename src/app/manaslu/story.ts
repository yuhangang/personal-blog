import manasluCopy from "../../data/gallery/manaslu.json" with { type: "json" };

export const MANASLU_COPY = manasluCopy;

export type ManasluDayId =
  | "day-01"
  | "day-02"
  | "day-03"
  | "day-04"
  | "day-05"
  | "day-06"
  | "day-07"
  | "day-08"
  | "day-09"
  | "day-10";

export type RailSegmentKind = "plate" | "stack";

export interface ManasluPlate {
  /** Zero-based position across the full sequence. */
  index: number;
  id: string;
  frameCode: string;
  dayId: ManasluDayId;
  dayNumber: number;
  dayLabel: string;
  dayTitle: string;
  location: string;
  elevationLabel: string;
  climateZone: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
  /** True aspect ratio (width / height) so photographs are never cropped. */
  ratio: number;
  dateLabel: string;
  timeLabel: string;
  caption: string;
  alt: string;
  focalMm: number | null;
  aperture: number | null;
  iso: number | null;
}

export interface RailSegment {
  id: string;
  kind: RailSegmentKind;
  plates: ManasluPlate[];
}

export interface ManasluDay {
  id: ManasluDayId;
  dayNumber: number;
  dayLabel: string;
  shortCode: string;
  date: string;
  title: string;
  route: string;
  via: string;
  elevationStartM: number;
  elevationPeakM: number;
  elevationEndM: number;
  elevationLabel: string;
  elevationShort: string;
  elevationDelta: string;
  climateBand: string;
  climateZone: string;
  note: string;
  segments: RailSegment[];
  plates: ManasluPlate[];
}

interface RawFrameSpec {
  id: string;
  width: number;
  height: number;
  focalMm: number | null;
  aperture: number | null;
  iso: number | null;
}

interface PlateCopy {
  dateLabel: string;
  timeLabel: string;
  location: string;
  caption: string;
  alt: string;
}

interface DayCopy {
  dayLabel: string;
  date: string;
  title: string;
  route: string;
  via: string;
  elevationLabel: string;
  elevationShort: string;
  elevationDelta: string;
  climateBand: string;
  climateZone: string;
  note: string;
}

const RAW_FRAMES: Record<string, RawFrameSpec> = {
  DSC02302: { id: "DSC02302", width: 2200, height: 1467, focalMm: 32, aperture: 5.6, iso: 100 },
  DSC02319: { id: "DSC02319", width: 2200, height: 1467, focalMm: 82, aperture: 5.6, iso: 100 },
  DSC02832: { id: "DSC02832", width: 2200, height: 1467, focalMm: 65, aperture: 5.6, iso: 100 },
  DSC03111: { id: "DSC03111", width: 1467, height: 2200, focalMm: 45, aperture: 5.6, iso: 100 },
  DSC03090: { id: "DSC03090", width: 2200, height: 1467, focalMm: 24, aperture: 5.6, iso: 100 },
  DSC03189: { id: "DSC03189", width: 2200, height: 1467, focalMm: 45, aperture: 5.6, iso: 100 },
  DSC03275: { id: "DSC03275", width: 2200, height: 1467, focalMm: 40, aperture: 4.5, iso: 3200 },
  DSC03322: { id: "DSC03322", width: 2200, height: 1467, focalMm: 105, aperture: 5, iso: 320 },
  DSC03533: { id: "DSC03533", width: 2200, height: 1467, focalMm: 28, aperture: 5.6, iso: 50 },
  DSC03568: { id: "DSC03568", width: 2200, height: 1467, focalMm: 24, aperture: 5.6, iso: 100 },
  DSC03603: { id: "DSC03603", width: 2200, height: 1467, focalMm: 47, aperture: 5.6, iso: 100 },
  DSC03781: { id: "DSC03781", width: 2200, height: 1467, focalMm: 24, aperture: 5.6, iso: 100 },
  DSC03785: { id: "DSC03785", width: 2200, height: 1467, focalMm: 105, aperture: 5.6, iso: 100 },
  DSC03802: { id: "DSC03802", width: 2200, height: 1467, focalMm: 70, aperture: 5.6, iso: 100 },
  DSC03797: { id: "DSC03797", width: 1467, height: 2200, focalMm: 96, aperture: 5.6, iso: 100 },
  DSC04031: { id: "DSC04031", width: 2200, height: 1467, focalMm: 45, aperture: 5.6, iso: 100 },
  DSC04051: { id: "DSC04051", width: 2200, height: 1467, focalMm: 58, aperture: 5.6, iso: 100 },
  DSC04085: { id: "DSC04085", width: 2200, height: 1467, focalMm: 24, aperture: 5.6, iso: 100 },
  DSC04199: { id: "DSC04199", width: 2200, height: 1467, focalMm: 24, aperture: 5.6, iso: 100 },
  DSC04201: { id: "DSC04201", width: 2200, height: 1467, focalMm: 75, aperture: 5.6, iso: 100 },
  DSC04216: { id: "DSC04216", width: 2200, height: 1467, focalMm: 105, aperture: 5.6, iso: 100 },
  DSC04253: { id: "DSC04253", width: 1467, height: 2200, focalMm: 105, aperture: 5.6, iso: 100 },
  DSC04324: { id: "DSC04324", width: 2200, height: 1467, focalMm: 105, aperture: 6.3, iso: 100 },
  DSC04361: { id: "DSC04361", width: 1467, height: 2200, focalMm: 60, aperture: 6.3, iso: 100 },
  DSC04378: { id: "DSC04378", width: 2200, height: 1467, focalMm: 58, aperture: 5.6, iso: 100 },
  DSC04404: { id: "DSC04404", width: 2200, height: 1467, focalMm: 80, aperture: 5.6, iso: 100 },
  DSC04496: { id: "DSC04496", width: 2200, height: 1467, focalMm: 67, aperture: 5.6, iso: 320 },
  DSC04517: { id: "DSC04517", width: 2200, height: 1467, focalMm: 105, aperture: 5.6, iso: 100 },
  DSC04627: { id: "DSC04627", width: 2200, height: 1467, focalMm: 90, aperture: 5.6, iso: 100 },
  DSC04640: { id: "DSC04640", width: 2200, height: 1468, focalMm: 24, aperture: 4, iso: 320 },
  DSC04730: { id: "DSC04730", width: 2200, height: 1467, focalMm: 24, aperture: 4, iso: 2500 },
  DSC04800: { id: "DSC04800", width: 2200, height: 1468, focalMm: 35, aperture: 5.6, iso: 100 },
  DSC04829: { id: "DSC04829", width: 2200, height: 1467, focalMm: 40, aperture: 5.6, iso: 100 },
  DSC04840: { id: "DSC04840", width: 2200, height: 1467, focalMm: 24, aperture: 5.6, iso: 100 },
  DSC04938: { id: "DSC04938", width: 2200, height: 1467, focalMm: 58, aperture: 5.6, iso: 100 },
  DSC05303: { id: "DSC05303", width: 2200, height: 1467, focalMm: 35, aperture: 5.6, iso: 100 },
  DSC05316_1: { id: "DSC05316_1", width: 2200, height: 1468, focalMm: null, aperture: 5.6, iso: 125 },
  DSC05371: { id: "DSC05371", width: 2200, height: 1467, focalMm: 28, aperture: 5.6, iso: 100 },
  DSC05391: { id: "DSC05391", width: 2200, height: 1467, focalMm: 85, aperture: 5.6, iso: 100 },
};

interface SegmentBlueprint {
  kind: RailSegmentKind;
  frames: string[];
}

interface DayBlueprint {
  id: ManasluDayId;
  dayNumber: number;
  elevationStartM: number;
  elevationPeakM: number;
  elevationEndM: number;
  segments: SegmentBlueprint[];
}

const DAY_BLUEPRINTS: DayBlueprint[] = [
  {
    id: "day-01",
    dayNumber: 1,
    elevationStartM: 930,
    elevationPeakM: 1340,
    elevationEndM: 1340,
    segments: [
      { kind: "plate", frames: ["DSC02302"] },
      { kind: "plate", frames: ["DSC02319"] },
    ],
  },
  {
    id: "day-02",
    dayNumber: 2,
    elevationStartM: 1340,
    elevationPeakM: 1860,
    elevationEndM: 1860,
    segments: [
      { kind: "plate", frames: ["DSC02832"] },
      { kind: "plate", frames: ["DSC03111"] },
      { kind: "stack", frames: ["DSC03090", "DSC03189"] },
      { kind: "plate", frames: ["DSC03275"] },
    ],
  },
  {
    id: "day-03",
    dayNumber: 3,
    elevationStartM: 1860,
    elevationPeakM: 2630,
    elevationEndM: 2630,
    segments: [
      { kind: "plate", frames: ["DSC03322"] },
      { kind: "stack", frames: ["DSC03533", "DSC03568"] },
      { kind: "plate", frames: ["DSC03603"] },
    ],
  },
  {
    id: "day-04",
    dayNumber: 4,
    elevationStartM: 2630,
    elevationPeakM: 3500,
    elevationEndM: 3500,
    segments: [
      { kind: "plate", frames: ["DSC03781"] },
      { kind: "plate", frames: ["DSC03785"] },
      { kind: "plate", frames: ["DSC03802"] },
      { kind: "plate", frames: ["DSC03797"] },
    ],
  },
  {
    id: "day-05",
    dayNumber: 5,
    elevationStartM: 3500,
    elevationPeakM: 4050,
    elevationEndM: 3530,
    segments: [
      { kind: "plate", frames: ["DSC04031"] },
      { kind: "stack", frames: ["DSC04051", "DSC04085"] },
    ],
  },
  {
    id: "day-06",
    dayNumber: 6,
    elevationStartM: 3530,
    elevationPeakM: 4800,
    elevationEndM: 3530,
    segments: [
      { kind: "plate", frames: ["DSC04199"] },
      { kind: "plate", frames: ["DSC04201"] },
      { kind: "plate", frames: ["DSC04216"] },
      { kind: "plate", frames: ["DSC04253"] },
    ],
  },
  {
    id: "day-07",
    dayNumber: 7,
    elevationStartM: 3530,
    elevationPeakM: 3875,
    elevationEndM: 3875,
    segments: [
      { kind: "plate", frames: ["DSC04324"] },
      { kind: "plate", frames: ["DSC04361"] },
      { kind: "stack", frames: ["DSC04378", "DSC04404"] },
    ],
  },
  {
    id: "day-08",
    dayNumber: 8,
    elevationStartM: 3875,
    elevationPeakM: 4460,
    elevationEndM: 4460,
    segments: [
      { kind: "plate", frames: ["DSC04496"] },
      { kind: "plate", frames: ["DSC04517"] },
      { kind: "plate", frames: ["DSC04627"] },
    ],
  },
  {
    id: "day-09",
    dayNumber: 9,
    elevationStartM: 4460,
    elevationPeakM: 5106,
    elevationEndM: 3720,
    segments: [
      { kind: "plate", frames: ["DSC04640"] },
      { kind: "plate", frames: ["DSC04730"] },
      { kind: "plate", frames: ["DSC04800"] },
      { kind: "stack", frames: ["DSC04829", "DSC04840"] },
      { kind: "plate", frames: ["DSC04938"] },
    ],
  },
  {
    id: "day-10",
    dayNumber: 10,
    elevationStartM: 3720,
    elevationPeakM: 3720,
    elevationEndM: 1860,
    segments: [
      { kind: "plate", frames: ["DSC05303"] },
      { kind: "plate", frames: ["DSC05316_1"] },
      { kind: "plate", frames: ["DSC05371"] },
      { kind: "plate", frames: ["DSC05391"] },
    ],
  },
];

const DAY_COPY = manasluCopy.days as Record<ManasluDayId, DayCopy>;
const PLATE_COPY = manasluCopy.plates as Record<string, PlateCopy>;

let plateCursor = 0;

export const MANASLU_DAYS: ManasluDay[] = DAY_BLUEPRINTS.map((day) => {
  const dayCopy = DAY_COPY[day.id];
  const dayLabel = dayCopy.dayLabel;
  const shortCode = String(day.dayNumber).padStart(2, "0");

  const segments: RailSegment[] = day.segments.map((seg, sIdx) => ({
    id: `${day.id}-seg-${sIdx + 1}`,
    kind: seg.kind,
    plates: seg.frames.map((frameId): ManasluPlate => {
      const raw = RAW_FRAMES[frameId];
      const pCopy = PLATE_COPY[frameId];
      if (!raw || !pCopy) {
        throw new Error(`Manaslu story: missing frame ${frameId}`);
      }
      const index = plateCursor++;
      const num = String(index + 1).padStart(2, "0");
      return {
        index,
        id: raw.id,
        frameCode: num,
        dayId: day.id,
        dayNumber: day.dayNumber,
        dayLabel,
        dayTitle: dayCopy.title,
        location: pCopy.location,
        elevationLabel: dayCopy.elevationLabel,
        climateZone: dayCopy.climateZone,
        src: `https://cdn.yuhangang.com/manaslu/${raw.id}.webp`,
        thumb: `https://cdn.yuhangang.com/manaslu/thumb/${raw.id}.webp`,
        width: raw.width,
        height: raw.height,
        ratio: Number((raw.width / raw.height).toFixed(4)),
        dateLabel: pCopy.dateLabel,
        timeLabel: pCopy.timeLabel,
        caption: pCopy.caption,
        alt: pCopy.alt,
        focalMm: raw.focalMm,
        aperture: raw.aperture,
        iso: raw.iso,
      };
    }),
  }));

  return {
    id: day.id,
    dayNumber: day.dayNumber,
    dayLabel,
    shortCode,
    date: dayCopy.date,
    title: dayCopy.title,
    route: dayCopy.route,
    via: dayCopy.via,
    elevationStartM: day.elevationStartM,
    elevationPeakM: day.elevationPeakM,
    elevationEndM: day.elevationEndM,
    elevationLabel: dayCopy.elevationLabel,
    elevationShort: dayCopy.elevationShort,
    elevationDelta: dayCopy.elevationDelta,
    climateBand: dayCopy.climateBand,
    climateZone: dayCopy.climateZone,
    note: dayCopy.note,
    segments,
    plates: segments.flatMap((s) => s.plates),
  };
});

export const MANASLU_PLATES: ManasluPlate[] = MANASLU_DAYS.flatMap(
  (day) => day.plates,
);

export const MANASLU_COVER_PLATE: ManasluPlate =
  MANASLU_PLATES.find((p) => p.id === "DSC04800") ?? MANASLU_PLATES[0];

export function formatPlateExif(plate: ManasluPlate): string {
  const parts: string[] = [];
  if (plate.focalMm) parts.push(`${plate.focalMm}mm`);
  if (plate.aperture) parts.push(`f/${plate.aperture}`);
  if (plate.iso) parts.push(`ISO ${plate.iso}`);
  return parts.join(" · ");
}
