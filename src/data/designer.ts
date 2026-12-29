import type { DecorStyleId } from "@/data/styles";
import type { EstimatorAddonId } from "@/data/estimator";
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
};

export const drapeColours: ColourId[] = ["ivory", "white", "cream", "beige", "gold", "maroon", "green", "sage", "blush"];
export const flowerColours: ColourId[] = ["white", "cream", "marigold", "red", "pink", "blush"];

export const backdropIds: BackdropId[] = ["drape", "arch", "floral"];
export const flowerKinds: FlowerKind[] = ["fresh", "artificial", "none"];
export const pieceIds: PieceId[] = ["sofa", "lamps", "lights", "chandelier", "pillars", "pathway", "board"];

export const widthRange = { min: 12, max: 40, step: 2 };
export const heightRange = { min: 8, max: 16, step: 1 };

/** Where each signature style starts. */
export const presets: Record<DecorStyleId, StageDesign> = {
  kerala: { style: "kerala", drape: "ivory", flower: "marigold", width: 24, height: 11, backdrop: "drape", flowers: "fresh", pieces: ["sofa", "lamps", "lights", "pathway"] },
  royal: { style: "royal", drape: "maroon", flower: "red", width: 30, height: 13, backdrop: "arch", flowers: "fresh", pieces: ["sofa", "chandelier", "pillars", "pathway"] },
  garden: { style: "garden", drape: "blush", flower: "pink", width: 24, height: 10, backdrop: "floral", flowers: "fresh", pieces: ["sofa", "lights", "pillars", "board"] },
  minimal: { style: "minimal", drape: "white", flower: "white", width: 20, height: 10, backdrop: "arch", flowers: "artificial", pieces: ["sofa", "pillars"] },
};

/** Which budget estimator extras a design adds. */
export function designAddons(d: StageDesign): EstimatorAddonId[] {
  return [
    ...(d.flowers === "fresh" ? (["floral"] as const) : []),
    ...(d.pieces.includes("pathway") ? (["entrance"] as const) : []),
    ...(d.pieces.includes("lights") ? (["lighting"] as const) : []),
    ...(d.pieces.includes("lamps") ? (["traditional"] as const) : []),
  ];
}
