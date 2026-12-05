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
  landscape: string;
  human: string;
  segments: RailSegment[];
  plates: ManasluPlate[];
}

interface RawFrame {
  id: string;
  width: number;
  height: number;
  dateLabel: string;
  timeLabel: string;
  location: string;
  caption: string;
  alt: string;
  focalMm: number | null;
  aperture: number | null;
  iso: number | null;
}

const RAW_FRAMES: Record<string, RawFrame> = {
  // Day 01 — 13 Oct
  DSC02302: {
    id: "DSC02302",
    width: 2200,
    height: 1467,
    dateLabel: "13 Oct",
    timeLabel: "09:55",
    location: "Khorlabesi, Budhi Gandaki",
    caption: "Waterfall above the river gorge",
    alt: "Waterfall spilling down a steep green cliffside above the Budhi Gandaki river gorge",
    focalMm: 32,
    aperture: 5.6,
    iso: 100,
  },
  DSC02319: {
    id: "DSC02319",
    width: 2200,
    height: 1467,
    dateLabel: "13 Oct",
    timeLabel: "09:58",
    location: "Dobhan Gorge",
    caption: "Cliff-cut track",
    alt: "Narrow dirt mountain road winding along a sheer vegetated cliff face above the gorge",
    focalMm: 82,
    aperture: 5.6,
    iso: 100,
  },

  // Day 02 — 14 Oct
  DSC02832: {
    id: "DSC02832",
    width: 2200,
    height: 1467,
    dateLabel: "14 Oct",
    timeLabel: "08:09",
    location: "Salleri",
    caption: "Shringi Himal above the ridge",
    alt: "Mountain trail village framed by distant snow-covered Himalayan peaks in morning light",
    focalMm: 65,
    aperture: 5.6,
    iso: 100,
  },
  DSC03111: {
    id: "DSC03111",
    width: 1467,
    height: 2200,
    dateLabel: "14 Oct",
    timeLabel: "12:15",
    location: "Ekle Bhatti",
    caption: "Gorge wall and waterfall",
    alt: "Portrait view down the narrow river gorge with a tall waterfall ribboning down the cliff",
    focalMm: 45,
    aperture: 5.6,
    iso: 100,
  },
  DSC03090: {
    id: "DSC03090",
    width: 2200,
    height: 1467,
    dateLabel: "14 Oct",
    timeLabel: "12:10",
    location: "Above Philim",
    caption: "Budhi Gandaki canyon",
    alt: "Symmetrical V-shaped river gorge slicing between towering green cliffs with slender waterfalls",
    focalMm: 24,
    aperture: 5.6,
    iso: 100,
  },
  DSC03189: {
    id: "DSC03189",
    width: 2200,
    height: 1467,
    dateLabel: "14 Oct",
    timeLabel: "13:59",
    location: "Below Deng",
    caption: "Trail above river rapids",
    alt: "Narrow trail carved into a steep green cliff wall directly above roaring river rapids",
    focalMm: 45,
    aperture: 5.6,
    iso: 100,
  },
  DSC03275: {
    id: "DSC03275",
    width: 2200,
    height: 1467,
    dateLabel: "14 Oct",
    timeLabel: "17:46",
    location: "Deng",
    caption: "Teahouse at dusk",
    alt: "Timber teahouse glowing with warm light behind green-framed windows at blue hour",
    focalMm: 40,
    aperture: 4.5,
    iso: 3200,
  },

  // Day 03 — 15 Oct
  DSC03322: {
    id: "DSC03322",
    width: 2200,
    height: 1467,
    dateLabel: "15 Oct",
    timeLabel: "06:02",
    location: "Deng",
    caption: "Morning cloud over the ridges",
    alt: "Soft mist drifting between dark forested ridges and frosted high peaks at dawn",
    focalMm: 105,
    aperture: 5,
    iso: 320,
  },
  DSC03533: {
    id: "DSC03533",
    width: 2200,
    height: 1467,
    dateLabel: "15 Oct",
    timeLabel: "08:37",
    location: "Bihi Phedi",
    caption: "Hillside lodge",
    alt: "Trekker approaching a blue-painted timber teahouse perched on the forested valley trail",
    focalMm: 28,
    aperture: 5.6,
    iso: 50,
  },
  DSC03568: {
    id: "DSC03568",
    width: 2200,
    height: 1467,
    dateLabel: "15 Oct",
    timeLabel: "10:20",
    location: "Budhi Gandaki",
    caption: "Suspension crossing",
    alt: "Steel suspension bridge spanning a steep forested ravine along the Manaslu trail",
    focalMm: 24,
    aperture: 5.6,
    iso: 100,
  },
  DSC03603: {
    id: "DSC03603",
    width: 2200,
    height: 1467,
    dateLabel: "15 Oct",
    timeLabel: "11:08",
    location: "Ghap",
    caption: "Mani stone wall",
    alt: "Weathered Tibetan prayer slab carved in relief and set into a dry-stone wall",
    focalMm: 47,
    aperture: 5.6,
    iso: 100,
  },

  // Day 04 — 16 Oct
  DSC03781: {
    id: "DSC03781",
    width: 2200,
    height: 1467,
    dateLabel: "16 Oct",
    timeLabel: "10:22",
    location: "Lihi",
    caption: "Harvest sheaves on terraces",
    alt: "Stacked golden harvest sheaves across terraced mountain farmland beneath cloud-veiled ridges",
    focalMm: 24,
    aperture: 5.6,
    iso: 100,
  },
  DSC03785: {
    id: "DSC03785",
    width: 2200,
    height: 1467,
    dateLabel: "16 Oct",
    timeLabel: "10:36",
    location: "Sho",
    caption: "Prayer flags and snow peaks",
    alt: "Prayer flags in the foreground facing towering snow-covered Himalayan summits under a clear blue sky",
    focalMm: 105,
    aperture: 5.6,
    iso: 100,
  },
  DSC03802: {
    id: "DSC03802",
    width: 2200,
    height: 1467,
    dateLabel: "16 Oct",
    timeLabel: "11:16",
    location: "Lho",
    caption: "Manaslu above Ribung ridge",
    alt: "Wide view of Mt. Manaslu rising above stepped green terraces and hillside buildings at Lho",
    focalMm: 70,
    aperture: 5.6,
    iso: 100,
  },
  DSC03797: {
    id: "DSC03797",
    width: 1467,
    height: 2200,
    dateLabel: "16 Oct",
    timeLabel: "11:15",
    location: "Lho",
    caption: "Manaslu above terraces",
    alt: "Vertical composition of Mt. Manaslu's sunlit snow summit rising above terraced highland slopes at Lho",
    focalMm: 96,
    aperture: 5.6,
    iso: 100,
  },

  // Day 05 — 17 Oct
  DSC04031: {
    id: "DSC04031",
    width: 2200,
    height: 1467,
    dateLabel: "17 Oct",
    timeLabel: "09:58",
    location: "Pungyen Gompa, 4,050 m",
    caption: "Chorten under the east face",
    alt: "White Buddhist chorten standing on the rocky glacial plain of Pungyen Gompa beneath a massive glaciated mountain wall",
    focalMm: 45,
    aperture: 5.6,
    iso: 100,
  },
  DSC04051: {
    id: "DSC04051",
    width: 2200,
    height: 1467,
    dateLabel: "17 Oct",
    timeLabel: "10:06",
    location: "Pungyen Gompa",
    caption: "Cliffside stone hermitage",
    alt: "Whitewashed stone cliff dwellings built into a steep dry mountain wall near Pungyen Gompa",
    focalMm: 58,
    aperture: 5.6,
    iso: 100,
  },
  DSC04085: {
    id: "DSC04085",
    width: 2200,
    height: 1467,
    dateLabel: "17 Oct",
    timeLabel: "10:57",
    location: "Toward Samagaon",
    caption: "Children on horseback",
    alt: "Local children riding a white mountain horse along the grassy highland trail toward Samagaon",
    focalMm: 24,
    aperture: 5.6,
    iso: 100,
  },

  // Day 06 — 18 Oct
  DSC04199: {
    id: "DSC04199",
    width: 2200,
    height: 1467,
    dateLabel: "18 Oct",
    timeLabel: "10:47",
    location: "Above Birendra Tal, 3,691 m",
    caption: "Glacial lake from the moraine",
    alt: "Turquoise Birendra Lake far below snow-dusted moraine ridges and valley clouds near Samagaon",
    focalMm: 24,
    aperture: 5.6,
    iso: 100,
  },
  DSC04201: {
    id: "DSC04201",
    width: 2200,
    height: 1467,
    dateLabel: "18 Oct",
    timeLabel: "10:52",
    location: "Manaslu Glacier",
    caption: "Cloud over the ice wall",
    alt: "Thick white clouds swirling across jagged ice cliffs above dark crimson alpine scrub",
    focalMm: 75,
    aperture: 5.6,
    iso: 100,
  },
  DSC04216: {
    id: "DSC04216",
    width: 2200,
    height: 1467,
    dateLabel: "18 Oct",
    timeLabel: "12:02",
    location: "Manaslu Base Camp, 4,800 m",
    caption: "Trekkers on the snow ridge",
    alt: "Silhouetted trekkers walking across a windswept snowy ridge on the Manaslu Base Camp trail against mist",
    focalMm: 105,
    aperture: 5.6,
    iso: 100,
  },
  DSC04253: {
    id: "DSC04253",
    width: 1467,
    height: 2200,
    dateLabel: "18 Oct",
    timeLabel: "14:07",
    location: "Manaslu Icefall",
    caption: "Glacier seracs",
    alt: "Vertical close study of crevassed glacier seracs and folded snow plunging down the slope",
    focalMm: 105,
    aperture: 5.6,
    iso: 100,
  },

  // Day 07 — 19 Oct
  DSC04324: {
    id: "DSC04324",
    width: 2200,
    height: 1467,
    dateLabel: "19 Oct",
    timeLabel: "06:05",
    location: "Samagaon",
    caption: "Full moon before sunrise",
    alt: "Bright full moon poised just above a dark blue snow-dusted Himalayan ridge at Samagaon in pre-dawn twilight",
    focalMm: 105,
    aperture: 6.3,
    iso: 100,
  },
  DSC04361: {
    id: "DSC04361",
    width: 1467,
    height: 2200,
    dateLabel: "19 Oct",
    timeLabel: "06:10",
    location: "Samagaon",
    caption: "First light on the peak",
    alt: "Vertical view of a prayer flag in shadow with golden alpenglow igniting the snow peak behind Samagaon",
    focalMm: 60,
    aperture: 6.3,
    iso: 100,
  },
  DSC04378: {
    id: "DSC04378",
    width: 2200,
    height: 1467,
    dateLabel: "19 Oct",
    timeLabel: "06:35",
    location: "Samagaon",
    caption: "Morning sun on the stupa",
    alt: "Warm early sunlight hitting a stone stupa, prayer flags, and grazing horses in Samagaon",
    focalMm: 58,
    aperture: 5.6,
    iso: 100,
  },
  DSC04404: {
    id: "DSC04404",
    width: 2200,
    height: 1467,
    dateLabel: "19 Oct",
    timeLabel: "06:49",
    location: "Samagaon",
    caption: "Woodsmoke and yak",
    alt: "Hearth smoke drifting over stone-and-tin rooftops and a dark yak in crisp golden morning light",
    focalMm: 80,
    aperture: 5.6,
    iso: 100,
  },

  // Day 08 — 20 Oct
  DSC04496: {
    id: "DSC04496",
    width: 2200,
    height: 1467,
    dateLabel: "20 Oct",
    timeLabel: "08:36",
    location: "Athahra Saya Khola",
    caption: "Yaks by the glacial creek",
    alt: "Herd of dark yaks grazing beside an icy braided mountain stream below Samdo",
    focalMm: 67,
    aperture: 5.6,
    iso: 320,
  },
  DSC04517: {
    id: "DSC04517",
    width: 2200,
    height: 1467,
    dateLabel: "20 Oct",
    timeLabel: "09:14",
    location: "Larkya Bazar",
    caption: "Overlooking Syacha Glacier",
    alt: "Tiny lone figure standing on a golden ridge overlooking an immense mist-shrouded glacier valley near Larkya Bazar",
    focalMm: 105,
    aperture: 5.6,
    iso: 100,
  },
  DSC04627: {
    id: "DSC04627",
    width: 2200,
    height: 1467,
    dateLabel: "20 Oct",
    timeLabel: "14:21",
    location: "Dharmasala, 4,460 m",
    caption: "High camp valley",
    alt: "Layered ochre and shadowed alpine valleys meeting under heavy cloud and snow-streaked slopes near Dharmasala",
    focalMm: 90,
    aperture: 5.6,
    iso: 100,
  },

  // Day 09 — 21 Oct
  DSC04640: {
    id: "DSC04640",
    width: 2200,
    height: 1468,
    dateLabel: "21 Oct",
    timeLabel: "03:24",
    location: "Above Dharmasala",
    caption: "03:24 start under starlight",
    alt: "Star-filled night sky above moonlit serrated snow peaks with a single red headlamp glowing below",
    focalMm: 24,
    aperture: 4,
    iso: 320,
  },
  DSC04730: {
    id: "DSC04730",
    width: 2200,
    height: 1467,
    dateLabel: "21 Oct",
    timeLabel: "05:42",
    location: "Larkya Moraine",
    caption: "Pre-dawn glacial tarn",
    alt: "Still alpine tarn reflecting snow peaks at blue hour as trekkers pass along its dark shore",
    focalMm: 24,
    aperture: 4,
    iso: 2500,
  },
  DSC04800: {
    id: "DSC04800",
    width: 2200,
    height: 1468,
    dateLabel: "21 Oct",
    timeLabel: "06:45",
    location: "Upper Larkya Basin",
    caption: "First sun over the snowfield",
    alt: "Lone trekker standing on a boulder ridge overlooking a vast sunlit snow basin and towering granite wall",
    focalMm: 35,
    aperture: 5.6,
    iso: 100,
  },
  DSC04829: {
    id: "DSC04829",
    width: 2200,
    height: 1467,
    dateLabel: "21 Oct",
    timeLabel: "08:09",
    location: "Larkya La East Approach",
    caption: "Pack horses on the moraine",
    alt: "Caravan of pack horses and handlers crossing a snowy high-altitude slope under glacial peaks",
    focalMm: 40,
    aperture: 5.6,
    iso: 100,
  },
  DSC04840: {
    id: "DSC04840",
    width: 2200,
    height: 1467,
    dateLabel: "21 Oct",
    timeLabel: "08:22",
    location: "Larkya La, 5,106 m",
    caption: "Pass prayer flags",
    alt: "Prayer flags snapping in bright morning wind at the snowbound Larkya La mountain pass",
    focalMm: 24,
    aperture: 5.6,
    iso: 100,
  },
  DSC04938: {
    id: "DSC04938",
    width: 2200,
    height: 1467,
    dateLabel: "21 Oct",
    timeLabel: "09:38",
    location: "Ponkar Glacier",
    caption: "Western descent to Bimthang",
    alt: "Sweeping wall of ice-draped Himalayan peaks and glacial tongue unfolding across the descent valley toward Bimthang",
    focalMm: 58,
    aperture: 5.6,
    iso: 100,
  },

  // Day 10 — 22 Oct
  DSC05303: {
    id: "DSC05303",
    width: 2200,
    height: 1467,
    dateLabel: "22 Oct",
    timeLabel: "08:29",
    location: "Dudh Khola",
    caption: "Braided meltwater below Bimthang",
    alt: "Turquoise glacial river winding away from snow peaks through autumn-tinted valley scrub below Bimthang",
    focalMm: 35,
    aperture: 5.6,
    iso: 100,
  },
  DSC05316_1: {
    id: "DSC05316_1",
    width: 2200,
    height: 1468,
    dateLabel: "22 Oct",
    timeLabel: "09:03",
    location: "Karche",
    caption: "Pine crowns and massif",
    alt: "Dark Himalayan pine crowns silhouetted against a colossal snow peak glowing in soft haze near Karche",
    focalMm: null,
    aperture: 5.6,
    iso: 125,
  },
  DSC05371: {
    id: "DSC05371",
    width: 2200,
    height: 1467,
    dateLabel: "22 Oct",
    timeLabel: "11:27",
    location: "Goa – Tilije",
    caption: "Sheep flock on forest trail",
    alt: "Herd of woolly mountain sheep crowding a sunlit woodland path with their herder ahead near Goa and Tilije",
    focalMm: 28,
    aperture: 5.6,
    iso: 100,
  },
  DSC05391: {
    id: "DSC05391",
    width: 2200,
    height: 1467,
    dateLabel: "22 Oct",
    timeLabel: "15:50",
    location: "Above Dharapani",
    caption: "Rainbow in the lower gorge",
    alt: "Bright rainbow arching across rain mist and steep green walls of the lower mountain gorge approaching Dharapani",
    focalMm: 85,
    aperture: 5.6,
    iso: 100,
  },
};

interface SegmentBlueprint {
  kind: RailSegmentKind;
  frames: string[];
}

interface DayBlueprint {
  id: ManasluDayId;
  dayNumber: number;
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
  landscape: string;
  human: string;
  segments: SegmentBlueprint[];
}

const DAY_BLUEPRINTS: DayBlueprint[] = [
  {
    id: "day-01",
    dayNumber: 1,
    date: "13 Oct",
    title: "Machha Khola → Jagat",
    route: "Machha Khola → Jagat",
    via: "Khorlabesi, Tatopani, Dobhan",
    elevationStartM: 930,
    elevationPeakM: 1340,
    elevationEndM: 1340,
    elevationLabel: "930 → 1,340 m",
    elevationShort: "1,340 m",
    elevationDelta: "+410 m",
    climateBand: "Subtropical",
    climateZone: "Subtropical monsoon gorge",
    landscape: "Broadleaf jungle cliffs, waterfalls, Budhi Gandaki river.",
    human: "Cliff-cut jeep track, stone retaining walls.",
    segments: [
      { kind: "plate", frames: ["DSC02302"] },
      { kind: "plate", frames: ["DSC02319"] },
    ],
  },
  {
    id: "day-02",
    dayNumber: 2,
    date: "14 Oct",
    title: "Jagat → Deng",
    route: "Jagat → Deng",
    via: "Salleri, Philim, Ekle Bhatti",
    elevationStartM: 1340,
    elevationPeakM: 1860,
    elevationEndM: 1860,
    elevationLabel: "1,340 → 1,860 m",
    elevationShort: "1,860 m",
    elevationDelta: "+520 m",
    climateBand: "Subtropical",
    climateZone: "Upper subtropical canyon",
    landscape: "V-shaped gorge, bamboo rapids, first sight of Shringi Himal.",
    human: "Gurung ridge hamlets, stone steps, Deng teahouse at dusk.",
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
    date: "15 Oct",
    title: "Deng → Namrung",
    route: "Deng → Namrung",
    via: "Rana, Bihi Phedi, Ghap",
    elevationStartM: 1860,
    elevationPeakM: 2630,
    elevationEndM: 2630,
    elevationLabel: "1,860 → 2,630 m",
    elevationShort: "2,630 m",
    elevationDelta: "+770 m",
    climateBand: "Temperate",
    climateZone: "Warm temperate cloud forest",
    landscape: "Morning mist, pine and rhododendron ravines, whitewater.",
    human: "Suspension bridges, Bihi Phedi lodge, Ghap mani walls.",
    segments: [
      { kind: "plate", frames: ["DSC03322"] },
      { kind: "stack", frames: ["DSC03533", "DSC03568"] },
      { kind: "plate", frames: ["DSC03603"] },
    ],
  },
  {
    id: "day-04",
    dayNumber: 4,
    date: "16 Oct",
    title: "Namrung → Shyala",
    route: "Namrung → Shyala",
    via: "Lihi, Sho, Lho (3,180 m)",
    elevationStartM: 2630,
    elevationPeakM: 3500,
    elevationEndM: 3500,
    elevationLabel: "2,630 → 3,500 m",
    elevationShort: "3,500 m",
    elevationDelta: "+870 m",
    climateBand: "Sub-Alpine",
    climateZone: "Cool temperate to sub-alpine",
    landscape: "Valley opens, conifer slopes, Manaslu massif above treeline.",
    human: "Grain sheaves at Lihi, prayer flags at Sho and Lho.",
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
    date: "17 Oct",
    title: "Shyala → Samagaon",
    route: "Shyala → Pungyen Gompa → Samagaon",
    via: "Pungyen Gompa detour (4,050 m)",
    elevationStartM: 3500,
    elevationPeakM: 4050,
    elevationEndM: 3530,
    elevationLabel: "3,500 → 4,050 → 3,530 m",
    elevationShort: "4,050 m",
    elevationDelta: "+550 / −520 m",
    climateBand: "Sub-Alpine",
    climateZone: "Sub-alpine glacial meadow",
    landscape: "Stony outwash plain under Manaslu east face, ochre cliffs.",
    human: "White chorten, cliffside hermitage, children on horseback.",
    segments: [
      { kind: "plate", frames: ["DSC04031"] },
      { kind: "stack", frames: ["DSC04051", "DSC04085"] },
    ],
  },
  {
    id: "day-06",
    dayNumber: 6,
    date: "18 Oct",
    title: "Manaslu Base Camp",
    route: "Samagaon → Base Camp → Samagaon",
    via: "Birendra Tal (3,691 m), Manaslu Glacier",
    elevationStartM: 3530,
    elevationPeakM: 4800,
    elevationEndM: 3530,
    elevationLabel: "3,530 → 4,800 → 3,530 m",
    elevationShort: "4,800 m",
    elevationDelta: "Acclimatization",
    climateBand: "Alpine",
    climateZone: "Alpine tundra to glacier",
    landscape: "Turquoise Birendra Tal, fresh snow moraine, crevassed icefall.",
    human: "Trekkers walking single-file along the snow ridge.",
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
    date: "19 Oct",
    title: "Samagaon → Samdo",
    route: "Samagaon → Samdo",
    via: "Kermo Kharka, Budhi Gandaki",
    elevationStartM: 3530,
    elevationPeakM: 3875,
    elevationEndM: 3875,
    elevationLabel: "3,530 → 3,875 m",
    elevationShort: "3,875 m",
    elevationDelta: "+345 m",
    climateBand: "Alpine",
    climateZone: "Arid alpine steppe",
    landscape: "06:05 moonset, peak alpenglow, dry treeless valley.",
    human: "Village stupa, grazing horses, morning hearth smoke and yaks.",
    segments: [
      { kind: "plate", frames: ["DSC04324"] },
      { kind: "plate", frames: ["DSC04361"] },
      { kind: "stack", frames: ["DSC04378", "DSC04404"] },
    ],
  },
  {
    id: "day-08",
    dayNumber: 8,
    date: "20 Oct",
    title: "Samdo → Dharmasala",
    route: "Samdo → Dharmasala",
    via: "Athahra Saya Khola, Larkya Bazar",
    elevationStartM: 3875,
    elevationPeakM: 4460,
    elevationEndM: 4460,
    elevationLabel: "3,875 → 4,460 m",
    elevationShort: "4,460 m",
    elevationDelta: "+585 m",
    climateBand: "Alpine",
    climateZone: "High alpine scree",
    landscape: "Icy creek beds, Syacha Glacier fog basin, barren scree.",
    human: "Black yak herds, lone trekkers approaching high camp.",
    segments: [
      { kind: "plate", frames: ["DSC04496"] },
      { kind: "plate", frames: ["DSC04517"] },
      { kind: "plate", frames: ["DSC04627"] },
    ],
  },
  {
    id: "day-09",
    dayNumber: 9,
    date: "21 Oct",
    title: "Larkya La → Bimthang",
    route: "Dharmasala → Larkya La → Bimthang",
    via: "Larkya Tarns, Larkya La (5,106 m)",
    elevationStartM: 4460,
    elevationPeakM: 5106,
    elevationEndM: 3720,
    elevationLabel: "4,460 → 5,106 → 3,720 m",
    elevationShort: "5,106 m",
    elevationDelta: "+646 / −1,386 m",
    climateBand: "Nival",
    climateZone: "Nival snow & ice pass",
    landscape: "03:24 starlight, frozen moraine tarn, Ponkar glacier descent.",
    human: "Headlamp climb, pack horses, prayer flags at 5,106 m.",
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
    date: "22 Oct",
    title: "Bimthang → Dharapani",
    route: "Bimthang → Dharapani",
    via: "Dudh Khola, Karche, Goa, Tilije",
    elevationStartM: 3720,
    elevationPeakM: 3720,
    elevationEndM: 1860,
    elevationLabel: "3,720 → 1,860 m",
    elevationShort: "1,860 m",
    elevationDelta: "−1,860 m",
    climateBand: "Temperate",
    climateZone: "Pine forest to lower gorge",
    landscape: "Braided Dudh Khola, tall pines, canyon rain and rainbow.",
    human: "Working woodland paths, herder and sheep flock.",
    segments: [
      { kind: "plate", frames: ["DSC05303"] },
      { kind: "plate", frames: ["DSC05316_1"] },
      { kind: "plate", frames: ["DSC05371"] },
      { kind: "plate", frames: ["DSC05391"] },
    ],
  },
];

let plateCursor = 0;

export const MANASLU_DAYS: ManasluDay[] = DAY_BLUEPRINTS.map((day) => {
  const dayLabel = `Day ${String(day.dayNumber).padStart(2, "0")}`;
  const shortCode = String(day.dayNumber).padStart(2, "0");

  const segments: RailSegment[] = day.segments.map((seg, sIdx) => ({
    id: `${day.id}-seg-${sIdx + 1}`,
    kind: seg.kind,
    plates: seg.frames.map((frameId): ManasluPlate => {
      const raw = RAW_FRAMES[frameId];
      if (!raw) {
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
        dayTitle: day.title,
        location: raw.location,
        elevationLabel: day.elevationLabel,
        climateZone: day.climateZone,
        src: `https://cdn.yuhangang.com/manaslu/${raw.id}.webp`,
        thumb: `https://cdn.yuhangang.com/manaslu/thumb/${raw.id}.webp`,
        width: raw.width,
        height: raw.height,
        ratio: Number((raw.width / raw.height).toFixed(4)),
        dateLabel: raw.dateLabel,
        timeLabel: raw.timeLabel,
        caption: raw.caption,
        alt: raw.alt,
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
    date: day.date,
    title: day.title,
    route: day.route,
    via: day.via,
    elevationStartM: day.elevationStartM,
    elevationPeakM: day.elevationPeakM,
    elevationEndM: day.elevationEndM,
    elevationLabel: day.elevationLabel,
    elevationShort: day.elevationShort,
    elevationDelta: day.elevationDelta,
    climateBand: day.climateBand,
    climateZone: day.climateZone,
    landscape: day.landscape,
    human: day.human,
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
