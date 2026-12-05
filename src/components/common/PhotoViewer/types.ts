import type { CSSProperties, ReactNode } from "react";

export interface ViewerPlate {
  /** Zero-based position in the viewer sequence. */
  index: number;
  id: string;
  src: string;
  thumb: string;
  alt: string;
  /** Exact width / height ratio so prints and sheet frames are never cropped. */
  ratio: number;
  /** Short archive/plate code displayed in the contact sheet (e.g. "01", "PT · 19"). */
  frameCode?: string;
  /** Primary place or subject label. */
  location?: string;
  /** Full caption line shown in the header on desktop and caption block on mobile. */
  caption: string;
  /** Secondary contextual/EXIF metadata line (e.g. focal length, elevation, date). */
  meta?: string;
}

export interface ViewerGroup {
  id: string;
  /** Optional leading numeral or day badge (e.g. "I", "01"). */
  tag?: string;
  title: string;
  /** Right-aligned summary metadata for the group header. */
  meta?: string;
  plates: ViewerPlate[];
}

export interface PhotoViewerAriaLabels {
  dialog?: string;
  close?: string;
  prev?: string;
  next?: string;
  index?: string;
  plate?: string;
}

export interface PhotoViewerProps {
  plates: ViewerPlate[];
  groups: ViewerGroup[];
  activeIndex: number | null;
  isSheetMode: boolean;
  onChangeIndex: (nextIndex: number) => void;
  onToggleSheet: (open: boolean) => void;
  /** Called after the dialog closes, passing the final plate index the user left on. */
  onClose: (finalIndex: number | null) => void;
  /** Summary text displayed in the top bar while Contact Sheet Index is active. */
  sheetSummary: string;
  /** Leading label for the Contact Sheet Index bar (default: "Index"). */
  sheetBadge?: string;
  /** Zero-pad plate counters like "01 / 42" (default: true). */
  padCount?: boolean;
  /**
   * "dissolve" applies a crisp overlapping cross-dissolve.
   * "crossfade" enforces strictly opacity-only transitions with zero scale/slide (Pantai Timor rule).
   */
  transitionStyle?: "dissolve" | "crossfade";
  /** Show subtle directional arrows along the left/right edges on desktop hover (default: true). */
  showEdgeArrows?: boolean;
  /** Show a 1.5px sequence progress hairline along the bottom edge (default: true). */
  showProgressHairline?: boolean;
  /** Allow 1× ↔ 2.25× focal-point zoom via pinch, double-tap, Ctrl+wheel, and Z/+/-/0 keys (default: true). */
  allowZoom?: boolean;
  /** Allow toggling Quiet HUD via H key (desktop) or single tap on print (touch) (default: true). */
  allowQuietMode?: boolean;
  /** "framed" renders frameCode + location captions under sheet cells; "minimal" renders pure image strips. */
  sheetCellStyle?: "framed" | "minimal";
  /** Optional class applied to group headings in the Contact Sheet (e.g. Cormorant font on Pantai Timor). */
  sheetTitleClassName?: string;
  /** Optional class applied to text action buttons (e.g. Manaslu roll trigger). */
  actionButtonClassName?: string;
  /** Optional wrapper for action labels (e.g. Manaslu RollLabel). */
  renderActionLabel?: (text: string) => ReactNode;
  /** Route theme CSS custom properties (--pv-bg, --pv-ink, --pv-accent, etc.). */
  themeVars?: CSSProperties;
  /** Optional extra class on the <dialog> root. */
  className?: string;
  ariaLabels?: PhotoViewerAriaLabels;
}
