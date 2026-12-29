import type { DecorStyleId } from "@/data/styles";
import type { Dictionary } from "@/i18n/dictionaries";

/** Options and starting points for the "Design your stage" tool. Names are in the dictionaries under `designer`. */

type Text = Dictionary["designer"];
export type ColourId = keyof Text["colours"];
export type BackdropId = keyof Text["backdrops"];
export type FlowerKind = keyof Text["flowerKinds"];
export type SeatId = keyof Text["seats"];
export type LightId = keyof Text["glows"];
export type PieceId = keyof Text["items"];

export type StageDesign = {
  style: DecorStyleId;
  drape: ColourId;
  flower: ColourId;
  carpet: ColourId;
  width: number;
  height: number;
  backdrop: BackdropId;
  flowers: FlowerKind;
  seat: SeatId;
  glow: LightId;
  /** Lettering on the backdrop, typed by the visitor. */
  names: string;
  pieces: PieceId[];
};

export const colours: Record<ColourId, string> = {
  ivory: "#f4eedf",
  cream: "#eadfc6",
  white: "#ffffff",
  gold: "#c9a14a",
  beige: "#c8b79a",
  yellow: "#f0c838",
  marigold: "#e8951c",
  peach: "#f4bd9b",
  blush: "#f2d0cd",
  pink: "#e58aa3",
  red: "#b3202e",
  maroon: "#6b1e2a",
  purple: "#5a2c6e",
  lavender: "#b7a2d4",
  blue: "#27457f",
  teal: "#1f6b6e",
  sage: "#9bb08f",
  green: "#3e6b45",
  brown: "#4a372d",
};
/** Needs a white tick on its swatch. */
export const darkColours: ColourId[] = ["red", "maroon", "purple", "blue", "teal", "green", "brown"];

export const drapeColours: ColourId[] = ["ivory", "white", "cream", "beige", "gold", "peach", "blush", "red", "maroon", "purple", "lavender", "blue", "teal", "sage", "green", "brown"];
export const flowerColours: ColourId[] = ["white", "cream", "yellow", "marigold", "red", "pink", "blush", "peach", "lavender"];
export const carpetColours: ColourId[] = ["red", "maroon", "cream", "gold", "green", "blue", "purple", "blush"];

/** Colour of the light washing over the stage. */
export const glows: Record<LightId, [near: string, mid: string, far: string]> = {
  warm: ["#7a5a2c", "#3d3220", "#17140d"],
  green: ["#4a6a58", "#21402f", "#10231b"],
  rose: ["#83465c", "#47263a", "#1c1019"],
  blue: ["#3f5f91", "#1f3357", "#0d1526"],
  purple: ["#6a4a8c", "#372650", "#150f22"],
};

export const backdropIds: BackdropId[] = ["drape", "arch", "floral", "mandapam", "ring"];
export const flowerKinds: FlowerKind[] = ["fresh", "artificial", "none"];
export const seatIds: SeatId[] = ["sofa", "thrones", "swing", "none"];
export const glowIds: LightId[] = ["warm", "green", "rose", "blue", "purple"];

export const pieceGroups: { id: keyof Text["groups"]; pieces: PieceId[] }[] = [
  { id: "kerala", pieces: ["lamps", "diyas", "umbrellas", "nettipattam", "banana", "pookalam"] },
  { id: "flowers", pieces: ["pillars", "pathway", "strings", "balloons", "palms"] },
  { id: "lights", pieces: ["lights", "chandelier", "spotlights", "sparklers"] },
  { id: "extras", pieces: ["board", "cake", "chairs"] },
];
export const pieceIds = pieceGroups.flatMap((g) => g.pieces);

export const widthRange = { min: 12, max: 40, step: 2 };
export const heightRange = { min: 8, max: 16, step: 1 };
export const namesMax = 24;

/** Where each signature style starts. */
export const presets: Record<DecorStyleId, StageDesign> = {
  kerala: { style: "kerala", drape: "ivory", flower: "marigold", carpet: "red", width: 26, height: 11, backdrop: "drape", flowers: "fresh", seat: "sofa", glow: "green", names: "", pieces: ["lamps", "diyas", "nettipattam", "banana", "pookalam"] },
  royal: { style: "royal", drape: "maroon", flower: "red", carpet: "maroon", width: 32, height: 13, backdrop: "arch", flowers: "fresh", seat: "thrones", glow: "warm", names: "", pieces: ["pillars", "pathway", "chandelier", "spotlights"] },
  garden: { style: "garden", drape: "blush", flower: "pink", carpet: "cream", width: 24, height: 10, backdrop: "floral", flowers: "fresh", seat: "swing", glow: "green", names: "", pieces: ["pillars", "palms", "lights", "board"] },
  minimal: { style: "minimal", drape: "white", flower: "white", carpet: "cream", width: 20, height: 10, backdrop: "ring", flowers: "artificial", seat: "sofa", glow: "blue", names: "", pieces: ["pillars", "lights"] },
};

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** A random stage, keeping the names. */
export function surprise(current: StageDesign): StageDesign {
  return {
    style: current.style,
    names: current.names,
    drape: pick(drapeColours),
    flower: pick(flowerColours),
    carpet: pick(carpetColours),
    width: 20 + 2 * Math.floor(Math.random() * 8),
    height: 10 + Math.floor(Math.random() * 4),
    backdrop: pick(backdropIds),
    flowers: Math.random() < 0.8 ? "fresh" : "artificial",
    seat: pick(["sofa", "thrones", "swing"] as const),
    glow: pick(glowIds),
    pieces: pieceIds.filter(() => Math.random() < 0.4),
  };
}
