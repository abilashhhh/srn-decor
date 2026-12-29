/*
 * The stage is drawn to scale: 20 units to the foot, on a canvas 54 feet wide.
 * Everything is plain SVG so it changes instantly and stays sharp.
 */

export const FT = 20;
export const W = 54 * FT;
export const H = 540;
export const CX = W / 2;
export const FLOOR = 408; // where the stage meets the ground
export const DECK = FLOOR - 2 * FT; // top of the two-foot platform
export const GOLD = "#c9a14a";

export const r1 = (n: number) => Math.round(n * 10) / 10;

/** Mixes a hex colour towards black (negative) or white (positive). */
export function tone(hex: string, amount: number) {
  const target = amount < 0 ? 0 : 255;
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${channels.map((c) => Math.round(c + (target - c) * Math.abs(amount)).toString(16).padStart(2, "0")).join("")}`;
}

/** Repeatable scatter, so the drawing doesn't shimmer as options change. */
export function scatter(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function Blossom({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <circle r={r1(r)} fill={tone(color, -0.16)} />
      <circle r={r1(r * 0.7)} fill={color} cx={r1(-r * 0.12)} cy={r1(-r * 0.12)} />
      <circle r={r1(r * 0.3)} fill={tone(color, 0.45)} cx={r1(-r * 0.2)} cy={r1(-r * 0.2)} />
    </g>
  );
}

/** A loose bunch of blossoms and leaves inside an ellipse. */
export function Bunch({ x, y, rx, ry, color, seed, count }: { x: number; y: number; rx: number; ry: number; color: string; seed: number; count: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const angle = scatter(seed + i) * Math.PI * 2;
        const reach = Math.sqrt(scatter(seed + i + 50));
        const px = x + Math.cos(angle) * reach * rx;
        const py = y + Math.sin(angle) * reach * ry;
        return i % 4 === 0 ? (
          <ellipse key={i} cx={r1(px)} cy={r1(py)} rx={9} ry={4} fill="#4d6f4a" transform={`rotate(${Math.round(scatter(seed + i + 9) * 180)} ${r1(px)} ${r1(py)})`} />
        ) : (
          <Blossom key={i} x={px} y={py} r={5.5 + scatter(seed + i + 99) * 4} color={i % 5 === 1 ? tone(color, 0.35) : color} />
        );
      })}
    </g>
  );
}
