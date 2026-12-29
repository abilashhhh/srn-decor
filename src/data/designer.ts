import type { DecorStyleId } from "@/data/styles";
import type { Dictionary } from "@/i18n/dictionaries";

/** Options and starting points for the "Design your stage" tool. Names are in the dictionaries under `designer`. */

type Text = Dictionary["designer"];
export type ColourId = keyof Text["colours"];
export type BackdropId = keyof Text["backdrops"];
export type FlowerKind = keyof Text["flowerKinds"];
export type PieceId = keyof Text["items"];

export type StageDesign = {
  style: DecorStyleId;
  drape: ColourId;
  flower: ColourId;
  width: number;
  height: number;
  backdrop: BackdropId;
  flowers: FlowerKind;
  pieces: PieceId[];
};

export const colours: Record<ColourId, string> = {
  ivory: "#f4eedf",
  cream: "#eadfc6",
  white: "#ffffff",
  gold: "#c9a14a",
  beige: "#c8b79a",
  maroon: "#6b1e2a",
  brown: "#4a372d",
  green: "#3e6b45",
  sage: "#9bb08f",
  blush: "#f2d0cd",
  red: "#b3202e",
  marigold: "#e8951c",
  pink: "#e58aa3",
  yellow: "#f2cf3f",
  orange: "#e2701f",
  peach: "#f3b997",
  lavender: "#b9a5d6",
  purple: "#6d4a8c",
  blue: "#8fb4d9",
  navy: "#27406b",
};

export const drapeColours: ColourId[] = ["ivory", "white", "cream", "beige", "gold", "maroon", "green", "sage", "blush", "pink", "red", "yellow", "peach", "lavender", "purple", "blue", "navy"];
export const flowerColours: ColourId[] = ["white", "cream", "marigold", "red", "pink", "blush", "yellow", "orange", "peach", "lavender", "purple", "blue"];

export const backdropIds: BackdropId[] = ["drape", "arch", "floral", "mandapam", "ring", "panels"];
export const flowerKinds: FlowerKind[] = ["fresh", "artificial", "none"];

/** Everything that can be added to the stage, in the groups shown to visitors. */
export const pieceGroups: { id: keyof Text["groups"]; pieces: PieceId[] }[] = [
  { id: "seating", pieces: ["sofa", "swing", "chairs"] },
  { id: "traditional", pieces: ["lamps", "para", "vazha", "kuda", "pookalam", "urli"] },
  { id: "flowers", pieces: ["pillars", "pathway", "entry", "plants"] },
  { id: "lighting", pieces: ["lights", "chandelier", "lanterns", "spotlights", "screen"] },
  { id: "extras", pieces: ["ceiling", "balloons", "board", "cake", "frame", "sparklers", "fog"] },
];
export const pieceIds: PieceId[] = pieceGroups.flatMap((g) => g.pieces);

/** Adds or removes a piece. The sofa and the swing share one spot, so one replaces the other. */
export function togglePiece(pieces: PieceId[], id: PieceId): PieceId[] {
  if (pieces.includes(id)) return pieces.filter((p) => p !== id);
  const rival = id === "sofa" ? "swing" : id === "swing" ? "sofa" : undefined;
  return pieceIds.filter((p) => p === id || (pieces.includes(p) && p !== rival));
}


export const widthRange = { min: 12, max: 40, step: 2 };
export const heightRange = { min: 8, max: 16, step: 1 };

/** Where each signature style starts. */
export const presets: Record<DecorStyleId, StageDesign> = {
  kerala: { style: "kerala", drape: "ivory", flower: "marigold", width: 24, height: 11, backdrop: "drape", flowers: "fresh", pieces: ["sofa", "lamps", "vazha", "kuda", "pathway", "lights"] },
  royal: { style: "royal", drape: "maroon", flower: "red", width: 30, height: 13, backdrop: "arch", flowers: "fresh", pieces: ["sofa", "pillars", "pathway", "chandelier", "ceiling"] },
  garden: { style: "garden", drape: "blush", flower: "pink", width: 24, height: 10, backdrop: "floral", flowers: "fresh", pieces: ["sofa", "pillars", "plants", "lights", "lanterns", "board"] },
  minimal: { style: "minimal", drape: "white", flower: "white", width: 20, height: 10, backdrop: "arch", flowers: "artificial", pieces: ["sofa", "pillars", "plants"] },
};

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** A random design, for the "Surprise me" button. */
export function surprise(style: DecorStyleId): StageDesign {
  const size = (r: typeof widthRange) => r.min + r.step * Math.floor(Math.random() * ((r.max - r.min) / r.step + 1));
  const seat = pick(["sofa", "swing"] as const);
  return {
    style,
    drape: pick(drapeColours),
    flower: pick(flowerColours),
    width: Math.max(20, size(widthRange)),
    height: Math.max(10, size(heightRange)),
    backdrop: pick(backdropIds),
    flowers: pick(["fresh", "artificial"] as const),
    pieces: pieceIds.filter((p) => p === seat || (p !== "sofa" && p !== "swing" && Math.random() < 0.35)),
  };
}
