import angkorCopy from "../../data/gallery/angkor.json" with { type: "json" };

export const ANGKOR_COPY = angkorCopy;

export type AngkorChapterId =
  | "first-light"
  | "galleries"
  | "upper-sanctuary"
  | "bayon"
  | "royal-square"
  | "baray"
  | "threshold";

export type AngkorSanctuary = "Angkor Wat" | "Angkor Thom";

export type AngkorSurface = "light" | "dark";

export type RailSegmentKind = "plate" | "stack" | "pair" | "frieze";

export interface AngkorPlate {
  /** Zero-based position across all 42 plates in sequence order. */
  index: number;
  id: string;
  frameCode: string;
  chapterId: AngkorChapterId;
  chapterRoman: string;
  chapterTitle: string;
  sanctuary: AngkorSanctuary;
  location: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
  /** Exact aspect ratio (width / height) so photographs are never cropped. */
  ratio: number;
  dateLabel: string;
  timeLabel: string;
  caption: string;
  alt: string;
  focalMm: number;
  aperture: number;
  shutter: string;
  iso: number;
}

export interface AngkorSegment {
  id: string;
  kind: RailSegmentKind;
  note?: string;
  plates: AngkorPlate[];
}

export interface AngkorChapter {
  id: AngkorChapterId;
  order: number;
  roman: string;
  shortCode: string;
  sanctuary: AngkorSanctuary;
  partLabel: string;
  title: string;
  subtitle: string;
  timeWindow: string;
  dateSpan: string;
  surface: AngkorSurface;
  summary: string;
  architecture: string;
  siteNode: {
    x: number;
    y: number;
    labelX: number;
    labelY: number;
    align: "start" | "middle" | "end";
    shortName: string;
  };
  segments: AngkorSegment[];
  plates: AngkorPlate[];
}

interface RawFrameSpec {
  id: string;
  width: number;
  height: number;
  focalMm: number;
  aperture: number;
  shutter: string;
  iso: number;
}

interface PlateCopy {
  sanctuary: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  caption: string;
  alt: string;
}

interface ChapterCopy {
  sanctuary: string;
  partLabel: string;
  title: string;
  subtitle: string;
  timeWindow: string;
  dateSpan: string;
  architecture: string;
  summary: string;
  siteNodeShortName: string;
  segmentNotes?: Record<string, string>;
}

const RAW_FRAMES: Record<string, RawFrameSpec> = {
  "DSC05770-2": { id: "DSC05770-2", width: 2200, height: 1467, focalMm: 95, aperture: 4.5, shutter: "1/15s", iso: 800 },
  DSC06592: { id: "DSC06592", width: 2200, height: 1467, focalMm: 45, aperture: 4.5, shutter: "1/30s", iso: 160 },
  DSC06583: { id: "DSC06583", width: 2200, height: 1467, focalMm: 60, aperture: 4, shutter: "1/20s", iso: 1000 },
  DSC06600: { id: "DSC06600", width: 2200, height: 1467, focalMm: 70, aperture: 5, shutter: "1/30s", iso: 160 },
  DSC05952: { id: "DSC05952", width: 2200, height: 1467, focalMm: 98, aperture: 6.3, shutter: "1/50s", iso: 200 },
  DSC06608: { id: "DSC06608", width: 1467, height: 2200, focalMm: 105, aperture: 6.3, shutter: "1/100s", iso: 100 },
  DSC06002: { id: "DSC06002", width: 1468, height: 2200, focalMm: 32, aperture: 4, shutter: "1/250s", iso: 800 },
  DSC06018: { id: "DSC06018", width: 1467, height: 2200, focalMm: 47, aperture: 5.6, shutter: "1/80s", iso: 200 },
  DSC06059: { id: "DSC06059", width: 1760, height: 2200, focalMm: 24, aperture: 5, shutter: "1/50s", iso: 250 },
  DSC06060: { id: "DSC06060", width: 1760, height: 2200, focalMm: 58, aperture: 5, shutter: "1/50s", iso: 250 },
  DSC06061: { id: "DSC06061", width: 1760, height: 2200, focalMm: 50, aperture: 5, shutter: "1/50s", iso: 250 },
  DSC06065: { id: "DSC06065", width: 2200, height: 1467, focalMm: 45, aperture: 4, shutter: "1/50s", iso: 640 },
  DSC06074: { id: "DSC06074", width: 2200, height: 1467, focalMm: 35, aperture: 4, shutter: "1/50s", iso: 500 },
  DSC06075: { id: "DSC06075", width: 2200, height: 1237, focalMm: 47, aperture: 5.6, shutter: "1/100s", iso: 100 },
  DSC06089: { id: "DSC06089", width: 2200, height: 1467, focalMm: 60, aperture: 11, shutter: "1/100s", iso: 100 },
  DSC06102: { id: "DSC06102", width: 2200, height: 1467, focalMm: 55, aperture: 7.1, shutter: "1/400s", iso: 160 },
  DSC06107: { id: "DSC06107", width: 2200, height: 1467, focalMm: 35, aperture: 4, shutter: "1/60s", iso: 1250 },
  DSC06138: { id: "DSC06138", width: 2200, height: 1467, focalMm: 105, aperture: 5.6, shutter: "1/80s", iso: 100 },
  DSC06147: { id: "DSC06147", width: 1467, height: 2200, focalMm: 45, aperture: 5.6, shutter: "1/250s", iso: 100 },
  DSC06187: { id: "DSC06187", width: 1760, height: 2200, focalMm: 105, aperture: 5.6, shutter: "1/250s", iso: 100 },
  DSC06222: { id: "DSC06222", width: 2200, height: 1467, focalMm: 70, aperture: 6.3, shutter: "1/250s", iso: 100 },
  DSC06247: { id: "DSC06247", width: 2200, height: 1467, focalMm: 47, aperture: 16, shutter: "1/100s", iso: 100 },
  DSC06267: { id: "DSC06267", width: 1467, height: 2200, focalMm: 82, aperture: 6.3, shutter: "1/200s", iso: 100 },
  DSC06270: { id: "DSC06270", width: 1467, height: 2200, focalMm: 58, aperture: 6.3, shutter: "1/250s", iso: 100 },
  DSC06276: { id: "DSC06276", width: 1467, height: 2200, focalMm: 58, aperture: 5.6, shutter: "1/80s", iso: 100 },
  DSC06311: { id: "DSC06311", width: 2200, height: 1467, focalMm: 28, aperture: 4.5, shutter: "1/30s", iso: 100 },
  DSC06330: { id: "DSC06330", width: 1467, height: 2200, focalMm: 28, aperture: 8, shutter: "1/100s", iso: 100 },
  DSC06343: { id: "DSC06343", width: 2200, height: 1467, focalMm: 102, aperture: 5.6, shutter: "1/80s", iso: 1600 },
  DSC06336: { id: "DSC06336", width: 1467, height: 2200, focalMm: 58, aperture: 11, shutter: "1/80s", iso: 100 },
  DSC06694: { id: "DSC06694", width: 1467, height: 2200, focalMm: 65, aperture: 11, shutter: "1/100s", iso: 200 },
  DSC06363: { id: "DSC06363", width: 2200, height: 1467, focalMm: 28, aperture: 5, shutter: "1/60s", iso: 250 },
  DSC06674: { id: "DSC06674", width: 2200, height: 1467, focalMm: 47, aperture: 5.6, shutter: "1/20s", iso: 200 },
  DSC06384: { id: "DSC06384", width: 2200, height: 1467, focalMm: 73, aperture: 13, shutter: "1/40s", iso: 100 },
  DSC06439: { id: "DSC06439", width: 1467, height: 2200, focalMm: 80, aperture: 5.6, shutter: "1/160s", iso: 100 },
  DSC06466: { id: "DSC06466", width: 2200, height: 1467, focalMm: 75, aperture: 6.3, shutter: "1/200s", iso: 80 },
  DSC06696: { id: "DSC06696", width: 2200, height: 1467, focalMm: 105, aperture: 11, shutter: "1/160s", iso: 200 },
  DSC06475: { id: "DSC06475", width: 1467, height: 2200, focalMm: 35, aperture: 8, shutter: "1/125s", iso: 125 },
  DSC06800: { id: "DSC06800", width: 1467, height: 2200, focalMm: 99, aperture: 6.3, shutter: "1/125s", iso: 64 },
  DSC06804: { id: "DSC06804", width: 1467, height: 2200, focalMm: 93, aperture: 6.3, shutter: "1/125s", iso: 64 },
  DSC06808: { id: "DSC06808", width: 1467, height: 2200, focalMm: 88, aperture: 8, shutter: "1/160s", iso: 64 },
  DSC06817: { id: "DSC06817", width: 1467, height: 2200, focalMm: 58, aperture: 11, shutter: "1/125s", iso: 64 },
  DSC07146: { id: "DSC07146", width: 1467, height: 2200, focalMm: 93, aperture: 7.1, shutter: "1/250s", iso: 250 },
};

interface SegmentBlueprint {
  kind: RailSegmentKind;
  frames: string[];
}

interface ChapterBlueprint {
  id: AngkorChapterId;
  order: number;
  roman: string;
  shortCode: string;
  surface: AngkorSurface;
  siteNode: Omit<AngkorChapter["siteNode"], "shortName">;
  segments: SegmentBlueprint[];
}

const CHAPTER_BLUEPRINTS: ChapterBlueprint[] = [
  {
    id: "first-light",
    order: 1,
    roman: "I",
    shortCode: "01",
    surface: "light",
    siteNode: { x: 176, y: 356, labelX: 134, labelY: 359, align: "end" },
    segments: [
      { kind: "plate", frames: ["DSC05770-2"] },
      { kind: "plate", frames: ["DSC06592"] },
      { kind: "stack", frames: ["DSC06583", "DSC06600"] },
      { kind: "plate", frames: ["DSC05952"] },
      { kind: "plate", frames: ["DSC06608"] },
    ],
  },
  {
    id: "galleries",
    order: 2,
    roman: "II",
    shortCode: "02",
    surface: "light",
    siteNode: { x: 224, y: 382, labelX: 224, labelY: 416, align: "middle" },
    segments: [
      { kind: "plate", frames: ["DSC06002"] },
      { kind: "plate", frames: ["DSC06018"] },
      { kind: "frieze", frames: ["DSC06059", "DSC06060", "DSC06061"] },
      { kind: "stack", frames: ["DSC06065", "DSC06074"] },
      { kind: "plate", frames: ["DSC06075"] },
      { kind: "plate", frames: ["DSC06089"] },
    ],
  },
  {
    id: "upper-sanctuary",
    order: 3,
    roman: "III",
    shortCode: "03",
    surface: "light",
    siteNode: { x: 244, y: 356, labelX: 322, labelY: 326, align: "start" },
    segments: [
      { kind: "plate", frames: ["DSC06102"] },
      { kind: "plate", frames: ["DSC06107"] },
      { kind: "plate", frames: ["DSC06138"] },
      { kind: "plate", frames: ["DSC06147"] },
      { kind: "plate", frames: ["DSC06187"] },
    ],
  },
  {
    id: "bayon",
    order: 4,
    roman: "IV",
    shortCode: "04",
    surface: "dark",
    siteNode: { x: 224, y: 186, labelX: 136, labelY: 190, align: "end" },
    segments: [
      { kind: "plate", frames: ["DSC06222"] },
      { kind: "plate", frames: ["DSC06247"] },
      { kind: "pair", frames: ["DSC06267", "DSC06270"] },
      { kind: "plate", frames: ["DSC06276"] },
      { kind: "plate", frames: ["DSC06311"] },
      { kind: "plate", frames: ["DSC06330"] },
      { kind: "plate", frames: ["DSC06343"] },
      { kind: "pair", frames: ["DSC06336", "DSC06694"] },
      { kind: "stack", frames: ["DSC06363", "DSC06674"] },
      { kind: "plate", frames: ["DSC06384"] },
    ],
  },
  {
    id: "royal-square",
    order: 5,
    roman: "V",
    shortCode: "05",
    surface: "light",
    siteNode: { x: 266, y: 146, labelX: 314, labelY: 136, align: "start" },
    segments: [
      { kind: "plate", frames: ["DSC06439"] },
      { kind: "plate", frames: ["DSC06466"] },
      { kind: "plate", frames: ["DSC06696"] },
      { kind: "plate", frames: ["DSC06475"] },
    ],
  },
  {
    id: "baray",
    order: 6,
    roman: "VI",
    shortCode: "06",
    surface: "light",
    siteNode: { x: 372, y: 78, labelX: 372, labelY: 50, align: "middle" },
    segments: [
      { kind: "pair", frames: ["DSC06800", "DSC06804"] },
      { kind: "pair", frames: ["DSC06808", "DSC06817"] },
    ],
  },
  {
    id: "threshold",
    order: 7,
    roman: "VII",
    shortCode: "07",
    surface: "dark",
    siteNode: { x: 294, y: 356, labelX: 322, labelY: 360, align: "start" },
    segments: [
      { kind: "plate", frames: ["DSC07146"] },
    ],
  },
];

const CHAPTER_COPY = angkorCopy.chapters as Record<AngkorChapterId, ChapterCopy>;
const PLATE_COPY = angkorCopy.plates as Record<string, PlateCopy>;

let plateCursor = 0;

export const ANGKOR_CHAPTERS: AngkorChapter[] = CHAPTER_BLUEPRINTS.map(
  (chapter) => {
    const chCopy = CHAPTER_COPY[chapter.id];
    const segments: AngkorSegment[] = chapter.segments.map((seg, sIdx) => ({
      id: `${chapter.id}-seg-${sIdx + 1}`,
      kind: seg.kind,
      note: chCopy.segmentNotes?.[String(sIdx)],
      plates: seg.frames.map((frameId): AngkorPlate => {
        const raw = RAW_FRAMES[frameId];
        const pCopy = PLATE_COPY[frameId];
        if (!raw || !pCopy) {
          throw new Error(`Angkor story: missing frame ${frameId}`);
        }
        const index = plateCursor++;
        const num = String(index + 1).padStart(2, "0");
        return {
          index,
          id: raw.id,
          frameCode: num,
          chapterId: chapter.id,
          chapterRoman: chapter.roman,
          chapterTitle: chCopy.title,
          sanctuary: pCopy.sanctuary as AngkorSanctuary,
          location: pCopy.location,
          src: `https://cdn.yuhangang.com/angkor/${raw.id}.webp`,
          thumb: `https://cdn.yuhangang.com/angkor/thumb/${raw.id}.webp`,
          width: raw.width,
          height: raw.height,
          ratio: Number((raw.width / raw.height).toFixed(4)),
          dateLabel: pCopy.dateLabel,
          timeLabel: pCopy.timeLabel,
          caption: pCopy.caption,
          alt: pCopy.alt,
          focalMm: raw.focalMm,
          aperture: raw.aperture,
          shutter: raw.shutter,
          iso: raw.iso,
        };
      }),
    }));

    return {
      id: chapter.id,
      order: chapter.order,
      roman: chapter.roman,
      shortCode: chapter.shortCode,
      sanctuary: chCopy.sanctuary as AngkorSanctuary,
      partLabel: chCopy.partLabel,
      title: chCopy.title,
      subtitle: chCopy.subtitle,
      timeWindow: chCopy.timeWindow,
      dateSpan: chCopy.dateSpan,
      surface: chapter.surface,
      summary: chCopy.summary,
      architecture: chCopy.architecture,
      siteNode: {
        ...chapter.siteNode,
        shortName: chCopy.siteNodeShortName,
      },
      segments,
      plates: segments.flatMap((s) => s.plates),
    };
  },
);

export const ANGKOR_PLATES: AngkorPlate[] = ANGKOR_CHAPTERS.flatMap(
  (chapter) => chapter.plates,
);

export const ANGKOR_COVER_PLATE: AngkorPlate =
  ANGKOR_PLATES.find((p) => p.id === "DSC05770-2") ?? ANGKOR_PLATES[0];

export function formatPlateExif(plate: AngkorPlate): string {
  return `${plate.focalMm}mm · f/${plate.aperture} · ${plate.shutter} · ISO ${plate.iso}`;
}
