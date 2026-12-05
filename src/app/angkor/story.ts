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

interface RawFrame {
  id: string;
  sanctuary: AngkorSanctuary;
  width: number;
  height: number;
  dateLabel: string;
  timeLabel: string;
  location: string;
  caption: string;
  alt: string;
  focalMm: number;
  aperture: number;
  shutter: string;
  iso: number;
}

const RAW_FRAMES: Record<string, RawFrame> = {
  // ── CHAPTER I · FIRST LIGHT (ANGKOR WAT · WESTERN PONDS) ──
  "DSC05770-2": {
    id: "DSC05770-2",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "06:14",
    location: "Northern Reflection Pond",
    caption: "Five lotus towers at first light",
    alt: "Silhouette of Angkor Wat's lotus-bud towers and palm trees reflected in rippled water beneath an orange and deep indigo dawn sky",
    focalMm: 95,
    aperture: 4.5,
    shutter: "1/15s",
    iso: 800,
  },
  DSC06592: {
    id: "DSC06592",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "09 May",
    timeLabel: "06:28",
    location: "Northern Reflection Pond",
    caption: "Mirror pond under pink dawn clouds",
    alt: "Still mirror reflection of Angkor Wat's five towers and tall sugar palms across the western pond beneath glowing pink and amber clouds",
    focalMm: 45,
    aperture: 4.5,
    shutter: "1/30s",
    iso: 160,
  },
  DSC06583: {
    id: "DSC06583",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "09 May",
    timeLabel: "06:25",
    location: "Western Enclosure",
    caption: "Morning haze behind the sugar palms",
    alt: "Soft white and rose morning mist veiling Angkor Wat's sandstone towers behind twin sugar palms",
    focalMm: 60,
    aperture: 4,
    shutter: "1/20s",
    iso: 1000,
  },
  DSC06600: {
    id: "DSC06600",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "09 May",
    timeLabel: "06:31",
    location: "Western Approach",
    caption: "Central towers framed between palms",
    alt: "Cool silver early-morning light over Angkor Wat's clustered sandstone towers framed by two vertical sugar palm trunks",
    focalMm: 70,
    aperture: 5,
    shutter: "1/30s",
    iso: 160,
  },
  DSC05952: {
    id: "DSC05952",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "06:57",
    location: "Reflection Pond Edge",
    caption: "Sunrise watchers along the water",
    alt: "Crowds of early visitors lined along the reflection pond shore photographing Angkor Wat with the Northern Library behind",
    focalMm: 98,
    aperture: 6.3,
    shutter: "1/50s",
    iso: 200,
  },
  DSC06608: {
    id: "DSC06608",
    sanctuary: "Angkor Wat",
    width: 1467,
    height: 2200,
    dateLabel: "09 May",
    timeLabel: "07:11",
    location: "Outer Temple Grounds",
    caption: "Morning light across the yard",
    alt: "Woman shaking out a sunlit pale cloth beside parked scooters and plastic chairs under tall trees with Angkor Wat glowing in misty distance",
    focalMm: 105,
    aperture: 6.3,
    shutter: "1/100s",
    iso: 100,
  },

  // ── CHAPTER II · GALLERIES & FRIEZE (ANGKOR WAT) ──
  DSC06002: {
    id: "DSC06002",
    sanctuary: "Angkor Wat",
    width: 1468,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "07:22",
    location: "Outer Colonnade",
    caption: "Diagonal morning light down the gallery",
    alt: "Long sandstone pillared gallery receding into deep perspective with sharp diagonal shafts of morning sunlight striping the worn stone floor",
    focalMm: 32,
    aperture: 4,
    shutter: "1/250s",
    iso: 800,
  },
  DSC06018: {
    id: "DSC06018",
    sanctuary: "Angkor Wat",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "07:27",
    location: "Outer Enclosure Doorway",
    caption: "Forest path through a shadowed threshold",
    alt: "Symmetrical dark sandstone doorway and stone steps framing sunlit emerald foliage and a quiet dirt trail outside",
    focalMm: 47,
    aperture: 5.6,
    shutter: "1/80s",
    iso: 200,
  },
  DSC06059: {
    id: "DSC06059",
    sanctuary: "Angkor Wat",
    width: 1760,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "07:42",
    location: "East Gallery, South Wing",
    caption: "Vishnu at the center of the Ocean of Milk",
    alt: "Low bas-relief carving of four-armed Vishnu holding sword and discus at the pivot of the Churning of the Ocean of Milk beneath floating apsaras",
    focalMm: 24,
    aperture: 5,
    shutter: "1/50s",
    iso: 250,
  },
  DSC06060: {
    id: "DSC06060",
    sanctuary: "Angkor Wat",
    width: 1760,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "07:43",
    location: "East Gallery, South Wing",
    caption: "Devas pulling the serpent Vasuki",
    alt: "Angled perspective along the carved sandstone frieze showing crowned Devas pulling the giant serpent Vasuki in unison",
    focalMm: 58,
    aperture: 5,
    shutter: "1/50s",
    iso: 250,
  },
  DSC06061: {
    id: "DSC06061",
    sanctuary: "Angkor Wat",
    width: 1760,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "07:43",
    location: "East Gallery, South Wing",
    caption: "Celestial apsaras above the frieze",
    alt: "Close sandstone study of crowned Devas pulling Vasuki beneath rows of dancing celestial apsaras",
    focalMm: 50,
    aperture: 5,
    shutter: "1/50s",
    iso: 250,
  },
  DSC06065: {
    id: "DSC06065",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "07:46",
    location: "Inner Gallery",
    caption: "Lotus-coffered ceiling",
    alt: "Upward perspective of a carved geometric lotus-rosette coffered ceiling punctuated by a single missing dark tile",
    focalMm: 45,
    aperture: 4,
    shutter: "1/50s",
    iso: 640,
  },
  DSC06074: {
    id: "DSC06074",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "07:53",
    location: "Preah Poan (Hall of a Thousand Buddhas)",
    caption: "Carved sandstone pillar of meditating figures",
    alt: "Corner of a weathered square pillar densely incised with tiered rows of seated meditating figures inside the dark cloister",
    focalMm: 35,
    aperture: 4,
    shutter: "1/50s",
    iso: 500,
  },
  DSC06075: {
    id: "DSC06075",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1237,
    dateLabel: "08 May",
    timeLabel: "07:55",
    location: "Cruciform Cloister",
    caption: "Sunlight across the sunken basin",
    alt: "Widescreen view of Angkor Wat's Cruciform Cloister with morning light pouring through colonnades over sunken stone basins",
    focalMm: 47,
    aperture: 5.6,
    shutter: "1/100s",
    iso: 100,
  },
  DSC06089: {
    id: "DSC06089",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "08:06",
    location: "Inner Courtyard",
    caption: "Raking sun on carved plinth moldings",
    alt: "Warm raking morning sunlight illuminating layered sandstone lotus-petal moldings rising above bright green courtyard grass",
    focalMm: 60,
    aperture: 11,
    shutter: "1/100s",
    iso: 100,
  },

  // ── CHAPTER III · UPPER SANCTUARY (ANGKOR WAT · THE BAKAN) ──
  DSC06102: {
    id: "DSC06102",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "08:18",
    location: "Bakan Terrace",
    caption: "Central lotus towers in morning haze",
    alt: "Angkor Wat's carved sandstone central prasat towers rising above gallery roofs into luminous golden morning haze",
    focalMm: 55,
    aperture: 7.1,
    shutter: "1/400s",
    iso: 160,
  },
  DSC06107: {
    id: "DSC06107",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "08:23",
    location: "Upper Gallery",
    caption: "Seated Buddha in the shadowed corridor",
    alt: "Quiet dim upper stone gallery lit by bright side windows with a weathered stone Buddha seated on a wooden plinth",
    focalMm: 35,
    aperture: 4,
    shutter: "1/60s",
    iso: 1250,
  },
  DSC06138: {
    id: "DSC06138",
    sanctuary: "Angkor Wat",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "08:51",
    location: "View from the Bakan",
    caption: "Looking west across the libraries and palms",
    alt: "High view from the upper sanctuary looking west over sandstone roofs, tall sugar palms, the libraries, and outer western gopura",
    focalMm: 105,
    aperture: 5.6,
    shutter: "1/80s",
    iso: 100,
  },
  DSC06147: {
    id: "DSC06147",
    sanctuary: "Angkor Wat",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "08:55",
    location: "Upper Sanctuary",
    caption: "Carved pediment and corbelled roof",
    alt: "Elevated downward view of an intricately carved sandstone temple pediment and ribbed stone roof backed by dense green treetops",
    focalMm: 45,
    aperture: 5.6,
    shutter: "1/250s",
    iso: 100,
  },
  DSC06187: {
    id: "DSC06187",
    sanctuary: "Angkor Wat",
    width: 1760,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "09:26",
    location: "Outer Colonnade Wall",
    caption: "Macaques on the ledge, pigeons on the lawn",
    alt: "Stepped weathered sandstone outer colonnade of Angkor Wat with macaques seated along the pillars and pigeons scattered across bright green grass below",
    focalMm: 105,
    aperture: 5.6,
    shutter: "1/250s",
    iso: 100,
  },

  // ── CHAPTER IV · SOUTH GATE & THE BAYON (ANGKOR THOM) ──
  DSC06222: {
    id: "DSC06222",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "10:48",
    location: "South Gate (Tonle Om)",
    caption: "Four-faced gateway and moat reflection",
    alt: "South Gate of Angkor Thom with its four-faced tower and statue-lined causeway reflected in the wide moat as workers glide past in a small wooden boat",
    focalMm: 70,
    aperture: 6.3,
    shutter: "1/250s",
    iso: 100,
  },
  DSC06247: {
    id: "DSC06247",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "10:53",
    location: "South Gate Causeway",
    caption: "Stone guardian beside the moat",
    alt: "Close portrait of a weathered stone Deva guardian statue along the South Gate causeway backed by calm moat water and jungle treeline",
    focalMm: 47,
    aperture: 16,
    shutter: "1/100s",
    iso: 100,
  },
  DSC06267: {
    id: "DSC06267",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "11:06",
    location: "Southern Moat",
    caption: "Green water beneath overhanging canopy",
    alt: "Vertical study of Angkor Thom's rippling emerald moat water framed by dense tropical foliage",
    focalMm: 82,
    aperture: 6.3,
    shutter: "1/200s",
    iso: 100,
  },
  DSC06270: {
    id: "DSC06270",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "11:09",
    location: "South Gate Road",
    caption: "Cyclists passing beneath the gate",
    alt: "Two cyclists riding through the South Gate of Angkor Thom past a driver waiting in the shade on a scooter",
    focalMm: 58,
    aperture: 6.3,
    shutter: "1/250s",
    iso: 100,
  },
  DSC06276: {
    id: "DSC06276",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "11:20",
    location: "Bayon Approach",
    caption: "Face towers beside a buttressed tree",
    alt: "Massive buttressed tropical tree trunk in the foreground framing the stacked stone towers of Bayon Temple and a lone figure on the lawn",
    focalMm: 58,
    aperture: 5.6,
    shutter: "1/80s",
    iso: 100,
  },
  DSC06311: {
    id: "DSC06311",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "11:34",
    location: "Bayon Lower Gallery",
    caption: "Carved sandstone pillars in bouncing light",
    alt: "Inside Bayon's colonnade where heavy square sandstone pillars incised with dancing apsaras catch warm reflected midday light",
    focalMm: 28,
    aperture: 4.5,
    shutter: "1/30s",
    iso: 100,
  },
  DSC06330: {
    id: "DSC06330",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "11:44",
    location: "Bayon Inner Passage",
    caption: "Narrow stone canyon below the towers",
    alt: "Vertical corridor of towering weathered sandstone walls leading to a steep shadowed staircase beneath Bayon's face towers",
    focalMm: 28,
    aperture: 8,
    shutter: "1/100s",
    iso: 100,
  },
  DSC06343: {
    id: "DSC06343",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "11:52",
    location: "Bayon Shadowed Colonnade",
    caption: "Monks in saffron robes through the pillars",
    alt: "Buddhist monks in luminous saffron-orange robes stepping through a deeply shadowed carved sandstone colonnade inside Bayon Temple",
    focalMm: 102,
    aperture: 5.6,
    shutter: "1/80s",
    iso: 1600,
  },
  DSC06336: {
    id: "DSC06336",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "11:48",
    location: "Bayon Upper Shrine",
    caption: "Seated Buddha beneath a smiling Lokeshvara",
    alt: "Axial view of a stone Buddha meditating in a sanctuary doorway directly beneath a towering carved smiling stone face at Bayon",
    focalMm: 58,
    aperture: 11,
    shutter: "1/80s",
    iso: 100,
  },
  DSC06694: {
    id: "DSC06694",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "09 May",
    timeLabel: "08:44",
    location: "Bayon Sanctuary",
    caption: "Naga-coiled Buddha in morning side-light",
    alt: "Closer morning light on the weathered stone Buddha seated on coiled naga ledges inside Bayon with carved apsara pillars beside him",
    focalMm: 65,
    aperture: 11,
    shutter: "1/100s",
    iso: 200,
  },
  DSC06363: {
    id: "DSC06363",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "12:01",
    location: "Bayon Outer Wall",
    caption: "Deep-cut historical bas-relief",
    alt: "Close study of Bayon's weathered sandstone outer gallery wall carved with figures, banners, and dense Khmer narrative relief",
    focalMm: 28,
    aperture: 5,
    shutter: "1/60s",
    iso: 250,
  },
  DSC06674: {
    id: "DSC06674",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "09 May",
    timeLabel: "08:34",
    location: "Bayon Gallery Pilaster",
    caption: "Moss-dusted devata beside a doorway",
    alt: "Crowned sandstone devata carved in high relief on a mossy pilaster beside an open pillared Bayon doorway",
    focalMm: 47,
    aperture: 5.6,
    shutter: "1/20s",
    iso: 200,
  },
  DSC06384: {
    id: "DSC06384",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "12:24",
    location: "Bayon Outer Road",
    caption: "Motorbike streaking past the face towers",
    alt: "Slow-shutter photograph of a motorbike blurring across the road in front of Bayon's stone face towers while a woman stands still beneath a tree",
    focalMm: 73,
    aperture: 13,
    shutter: "1/40s",
    iso: 100,
  },

  // ── CHAPTER V · ROYAL SQUARE & FOREST GATE (ANGKOR THOM) ──
  DSC06439: {
    id: "DSC06439",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "13:34",
    location: "Royal Enclosure Wall",
    caption: "Breached laterite wall and fallen stone",
    alt: "Weathered rust-red laterite enclosure wall split open with lichen-spotted blocks spilled onto green grass in front of dense forest",
    focalMm: 80,
    aperture: 5.6,
    shutter: "1/160s",
    iso: 100,
  },
  DSC06466: {
    id: "DSC06466",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "08 May",
    timeLabel: "14:17",
    location: "Terrace of the Elephants",
    caption: "Guardian lions overlooking the Royal Square",
    alt: "Carved stone guardian lions perched along the edge of the laterite terrace facing the broad sunlit lawn and rain trees of Angkor Thom's Royal Square",
    focalMm: 75,
    aperture: 6.3,
    shutter: "1/200s",
    iso: 80,
  },
  DSC06696: {
    id: "DSC06696",
    sanctuary: "Angkor Thom",
    width: 2200,
    height: 1467,
    dateLabel: "09 May",
    timeLabel: "09:02",
    location: "Terrace of the Elephants",
    caption: "White-robed procession along the carved wall",
    alt: "Line of white-robed devotees and a saffron-robed monk walking single-file across green grass past the carved elephant pillars of the royal terrace",
    focalMm: 105,
    aperture: 11,
    shutter: "1/160s",
    iso: 200,
  },
  DSC06475: {
    id: "DSC06475",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "08 May",
    timeLabel: "14:42",
    location: "Forest Gate (East Wall)",
    caption: "Moss-covered archway opening onto a forest track",
    alt: "Tall corbelled stone city gate topped by weathered faces and flanked by carved elephant trunks, framed by bright sunlit leaves over an unpaved jungle path",
    focalMm: 35,
    aperture: 8,
    shutter: "1/125s",
    iso: 125,
  },

  // ── CHAPTER VI · JAYATATAKA BARAY (WATER & LOTUS) ──
  DSC06800: {
    id: "DSC06800",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "09 May",
    timeLabel: "10:37",
    location: "Jayatataka Baray",
    caption: "Pink lotuses across the flooded reservoir",
    alt: "Pink lotus blossoms and floating green pads stretching across the ancient reservoir toward pale skeletal tree trunks standing in the water",
    focalMm: 99,
    aperture: 6.3,
    shutter: "1/125s",
    iso: 64,
  },
  DSC06804: {
    id: "DSC06804",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "09 May",
    timeLabel: "10:37",
    location: "Jayatataka Baray",
    caption: "Lotus beds and drowned silver trunks",
    alt: "Blooming pink lotuses in the foreground leading toward submerged dead trees mirrored in the calm shallow water of the baray",
    focalMm: 93,
    aperture: 6.3,
    shutter: "1/125s",
    iso: 64,
  },
  DSC06808: {
    id: "DSC06808",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "09 May",
    timeLabel: "10:38",
    location: "Jayatataka Baray",
    caption: "Open water and lone bleached tree",
    alt: "Expansive wind-rippled blue water of the Jayatataka Baray bordered by bright lily pads with a solitary dead tree standing near the far shore",
    focalMm: 88,
    aperture: 8,
    shutter: "1/160s",
    iso: 64,
  },
  DSC06817: {
    id: "DSC06817",
    sanctuary: "Angkor Thom",
    width: 1467,
    height: 2200,
    dateLabel: "09 May",
    timeLabel: "10:45",
    location: "Jayatataka Baray",
    caption: "Wooden boat poling across sunlit water",
    alt: "Silhouetted wooden boat carrying seated passengers with a standing boatman poling across bright silver water framed by overhanging leaves",
    focalMm: 58,
    aperture: 11,
    shutter: "1/125s",
    iso: 64,
  },

  // ── EPILOGUE · LAST THRESHOLD (ANGKOR WAT · EASTERN GATE) ──
  DSC07146: {
    id: "DSC07146",
    sanctuary: "Angkor Wat",
    width: 1467,
    height: 2200,
    dateLabel: "09 May",
    timeLabel: "17:42",
    location: "Angkor Wat · Eastern Gate",
    caption: "Central tower framed from the eastern threshold",
    alt: "Looking from inside a dark stone doorway straight down a tree-lined avenue where two tiny figures stand facing Angkor Wat's towering central sanctuary in late afternoon light",
    focalMm: 93,
    aperture: 7.1,
    shutter: "1/250s",
    iso: 250,
  },
};

interface SegmentBlueprint {
  kind: RailSegmentKind;
  frames: string[];
  note?: string;
}

interface ChapterBlueprint {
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
  siteNode: AngkorChapter["siteNode"];
  segments: SegmentBlueprint[];
}

const CHAPTER_BLUEPRINTS: ChapterBlueprint[] = [
  {
    id: "first-light",
    order: 1,
    roman: "I",
    shortCode: "01",
    sanctuary: "Angkor Wat",
    partLabel: "Part I · Angkor Wat",
    title: "First Light",
    subtitle: "The western reflection ponds before seven",
    timeWindow: "06:14 — 07:11",
    dateSpan: "8–9 May",
    surface: "light",
    architecture: "West causeway, northern pond, sugar palms & outer grounds.",
    summary:
      "Two consecutive mornings along the water — from coral silhouette and glass-calm reflection to sunrise watchers gathering on the lawn.",
    siteNode: {
      x: 176,
      y: 356,
      labelX: 134,
      labelY: 359,
      align: "end",
      shortName: "Western Ponds",
    },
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
    sanctuary: "Angkor Wat",
    partLabel: "Part I · Angkor Wat",
    title: "Galleries & Frieze",
    subtitle: "Colonnades, bas-reliefs & cruciform cloister",
    timeWindow: "07:22 — 08:06",
    dateSpan: "8 May",
    surface: "light",
    architecture: "Outer colonnade, East Gallery south wing & Preah Poan basins.",
    summary:
      "Diagonal morning shafts down the sandstone colonnade, the Churning of the Ocean of Milk frieze, and sunlight across the sunken cloister.",
    siteNode: {
      x: 224,
      y: 382,
      labelX: 224,
      labelY: 416,
      align: "middle",
      shortName: "East Gallery",
    },
    segments: [
      { kind: "plate", frames: ["DSC06002"] },
      { kind: "plate", frames: ["DSC06018"] },
      {
        kind: "frieze",
        frames: ["DSC06059", "DSC06060", "DSC06061"],
        note: "East Gallery, South Wing — Samudra Manthana (Churning of the Ocean of Milk), 07:42.",
      },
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
    sanctuary: "Angkor Wat",
    partLabel: "Part I · Angkor Wat",
    title: "The Bakan",
    subtitle: "Upper sanctuary towers & outer wall",
    timeWindow: "08:18 — 09:26",
    dateSpan: "8 May",
    surface: "light",
    architecture: "Central lotus quincunx, shadowed upper galleries & outer wall.",
    summary:
      "Above the galleries, the five lotus towers rise into bright morning haze while westward views drop across the libraries and palms.",
    siteNode: {
      x: 244,
      y: 356,
      labelX: 322,
      labelY: 326,
      align: "start",
      shortName: "Bakan Towers",
    },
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
    sanctuary: "Angkor Thom",
    partLabel: "Part II · Angkor Thom",
    title: "South Gate & Bayon",
    subtitle: "Across the moat into the mountain of stone faces",
    timeWindow: "10:48 — 12:24 · 08:34",
    dateSpan: "8–9 May",
    surface: "dark",
    architecture: "Tonle Om Gate causeway, Bayon colonnades & face towers.",
    summary:
      "North into the walled royal city of Jayavarman VII: stone guardians along the moat, Bayon's labyrinth of faces, and saffron robes in shadow.",
    siteNode: {
      x: 224,
      y: 186,
      labelX: 136,
      labelY: 190,
      align: "end",
      shortName: "Bayon Center",
    },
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
    sanctuary: "Angkor Thom",
    partLabel: "Part II · Angkor Thom",
    title: "Terraces & Gate",
    subtitle: "Laterite walls, Royal Square & forest exit",
    timeWindow: "13:34 — 14:42 · 09:02",
    dateSpan: "8–9 May",
    surface: "light",
    architecture: "Royal enclosure laterite wall, Terrace of the Elephants & East Gate.",
    summary:
      "Collapsed palace walls, stone lions facing the lawn, white-robed devotees walking past carved elephants, and a mossy gate into jungle.",
    siteNode: {
      x: 266,
      y: 146,
      labelX: 314,
      labelY: 136,
      align: "start",
      shortName: "Royal Terrace",
    },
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
    sanctuary: "Angkor Thom",
    partLabel: "Part II · Angkor Thom",
    title: "Jayatataka Baray",
    subtitle: "Lotuses, drowned trees & open water",
    timeWindow: "10:37 — 10:45",
    dateSpan: "9 May",
    surface: "light",
    architecture: "Northeast reservoir basin, flooded woodland & lotus shallows.",
    summary:
      "Northeast of the city walls, the ancient reservoir opens to pink lotuses, bleached trunks standing in water, and a wooden boat crossing the glare.",
    siteNode: {
      x: 372,
      y: 78,
      labelX: 372,
      labelY: 50,
      align: "middle",
      shortName: "Jayatataka Baray",
    },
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
    sanctuary: "Angkor Wat",
    partLabel: "Epilogue · Last Light",
    title: "Eastern Gate",
    subtitle: "Looking back down the axis at 17:42",
    timeWindow: "17:42",
    dateSpan: "9 May",
    surface: "dark",
    architecture: "Rear eastern gopura framed along Angkor Wat's central axis.",
    summary:
      "At the quiet rear entrance of Angkor Wat, two figures pause halfway down the shaded causeway while late sun settles onto the central tower.",
    siteNode: {
      x: 294,
      y: 356,
      labelX: 322,
      labelY: 360,
      align: "start",
      shortName: "Eastern Gate",
    },
    segments: [{ kind: "plate", frames: ["DSC07146"] }],
  },
];

let plateCursor = 0;

export const ANGKOR_CHAPTERS: AngkorChapter[] = CHAPTER_BLUEPRINTS.map(
  (chapter) => {
    const segments: AngkorSegment[] = chapter.segments.map((seg, sIdx) => ({
      id: `${chapter.id}-seg-${sIdx + 1}`,
      kind: seg.kind,
      note: seg.note,
      plates: seg.frames.map((frameId): AngkorPlate => {
        const raw = RAW_FRAMES[frameId];
        if (!raw) {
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
          chapterTitle: chapter.title,
          sanctuary: raw.sanctuary,
          location: raw.location,
          src: `https://cdn.yuhangang.com/angkor/${raw.id}.webp`,
          thumb: `https://cdn.yuhangang.com/angkor/thumb/${raw.id}.webp`,
          width: raw.width,
          height: raw.height,
          ratio: Number((raw.width / raw.height).toFixed(4)),
          dateLabel: raw.dateLabel,
          timeLabel: raw.timeLabel,
          caption: raw.caption,
          alt: raw.alt,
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
      sanctuary: chapter.sanctuary,
      partLabel: chapter.partLabel,
      title: chapter.title,
      subtitle: chapter.subtitle,
      timeWindow: chapter.timeWindow,
      dateSpan: chapter.dateSpan,
      surface: chapter.surface,
      summary: chapter.summary,
      architecture: chapter.architecture,
      siteNode: chapter.siteNode,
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
