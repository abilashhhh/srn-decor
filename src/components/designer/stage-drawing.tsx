import { colours, glows, type StageDesign } from "@/data/designer";

/*
 * The stage, drawn to scale: 20 units to the foot, on a canvas 46 feet wide.
 * Everything is plain SVG so it changes instantly and stays sharp.
 */

const FT = 20;
const W = 46 * FT;
const H = 480;
const CX = W / 2;
const FLOOR = 408; // where the stage meets the ground
const DECK = FLOOR - 2 * FT; // top of the two-foot platform
const GOLD = "#c9a14a";

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Mixes a hex colour towards black (negative) or white (positive). */
function tone(hex: string, amount: number) {
  const target = amount < 0 ? 0 : 255;
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${channels.map((c) => Math.round(c + (target - c) * Math.abs(amount)).toString(16).padStart(2, "0")).join("")}`;
}

/** Repeatable scatter, so the drawing doesn't shimmer as options change. */
function scatter(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Blossom({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <circle r={r1(r)} fill={tone(color, -0.16)} />
      <circle r={r1(r * 0.7)} fill={color} cx={r1(-r * 0.12)} cy={r1(-r * 0.12)} />
      <circle r={r1(r * 0.3)} fill={tone(color, 0.45)} cx={r1(-r * 0.2)} cy={r1(-r * 0.2)} />
    </g>
  );
}

/** A loose bunch of blossoms and leaves inside an ellipse. */
function Bunch({ x, y, rx, ry, color, seed, count }: { x: number; y: number; rx: number; ry: number; color: string; seed: number; count: number }) {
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

function archPath(cx: number, width: number, top: number) {
  const half = width / 2;
  const spring = Math.min(top + half * 1.05, DECK - 10);
  return `M${r1(cx - half)} ${DECK}V${r1(spring)}Q${r1(cx - half)} ${r1(top + half * 0.25)} ${r1(cx)} ${r1(top)}Q${r1(cx + half)} ${r1(top + half * 0.25)} ${r1(cx + half)} ${r1(spring)}V${DECK}Z`;
}

export function StageDrawing({ design: d, label }: { design: StageDesign; label: string }) {
  const drape = colours[d.drape];
  const flower = colours[d.flower];
  const carpet = colours[d.carpet];
  const [near, mid, far] = glows[d.glow];
  const has = (p: StageDesign["pieces"][number]) => d.pieces.includes(p);

  const half = (d.width * FT) / 2;
  const back = half * 0.94; // the backdrop is a little narrower than the deck
  const left = CX - back;
  const top = DECK - d.height * FT;
  const span = back * 2;
  const pleats = Math.round(span / 14);
  const swags = Math.max(3, Math.round(span / 90));
  const flowersOn = d.flowers !== "none";
  const ringR = Math.min((d.height * FT) / 2, span * 0.32);
  const names = d.names.trim();

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full">
      <defs>
        <radialGradient id="stage-glow" cx="50%" cy="58%" r="62%">
          <stop offset="0" stopColor={near} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={far} />
        </radialGradient>
        <linearGradient id="stage-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone(mid, -0.15)} />
          <stop offset="1" stopColor={tone(far, -0.3)} />
        </linearGradient>
        <linearGradient id="stage-pleat" x1="0" x2="1">
          <stop offset="0" stopColor="#3a2a10" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#3a2a10" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id="stage-light">
          <stop offset="0" stopColor="#fff3c9" />
          <stop offset="0.35" stopColor="#ffdf8c" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffdf8c" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={W} height={H} fill="url(#stage-glow)" />
      <rect y={FLOOR} width={W} height={H - FLOOR} fill="url(#stage-floor)" />

      {/* Backdrop */}
      {d.backdrop === "drape" && (
        <g>
          <rect x={r1(left)} y={top} width={r1(span)} height={DECK - top} fill={drape} />
          {Array.from({ length: pleats }, (_, i) => (
            <rect key={i} x={r1(left + (span / pleats) * i)} y={top} width={r1(span / pleats)} height={DECK - top} fill="url(#stage-pleat)" />
          ))}
          {Array.from({ length: swags }, (_, i) => {
            const w = span / swags;
            const x = left + w * i;
            return (
              <g key={i}>
                <path d={`M${r1(x)} ${top}Q${r1(x + w / 2)} ${top + 62} ${r1(x + w)} ${top}Z`} fill={tone(drape, -0.1)} />
                <path d={`M${r1(x)} ${top}Q${r1(x + w / 2)} ${top + 62} ${r1(x + w)} ${top}`} fill="none" stroke={GOLD} strokeWidth="2.5" />
              </g>
            );
          })}
        </g>
      )}
      {d.backdrop === "arch" &&
        [
          { x: CX - span * 0.35, w: span * 0.28, drop: 0.24 },
          { x: CX + span * 0.35, w: span * 0.28, drop: 0.24 },
          { x: CX, w: span * 0.42, drop: 0 },
        ].map(({ x, w, drop }) => {
          const archTop = top + d.height * FT * drop;
          return (
            <g key={x}>
              <path d={archPath(x, w, archTop)} fill={drape} stroke={GOLD} strokeWidth="4" />
              <path d={archPath(x, w * 0.8, archTop + 18)} fill={tone(drape, -0.09)} stroke={GOLD} strokeWidth="1.5" />
              <path d={archPath(x, w * 0.58, archTop + 38)} fill="none" stroke={GOLD} strokeOpacity="0.6" strokeWidth="1" />
            </g>
          );
        })}
      {d.backdrop === "floral" && (
        <g>
          <rect x={r1(left)} y={top} width={r1(span)} height={DECK - top} rx="6" fill="#3f5f41" />
          {Array.from({ length: Math.round((span * (DECK - top)) / 520) }, (_, i) => (
            <Blossom
              key={i}
              x={left + 8 + scatter(i + 3) * (span - 16)}
              y={top + 8 + scatter(i + 403) * (DECK - top - 14)}
              r={7 + scatter(i + 803) * 6}
              color={!flowersOn ? tone("#5d7f5a", scatter(i) * 0.3) : i % 6 === 0 ? drape : i % 4 === 0 ? tone(flower, 0.4) : flower}
            />
          ))}
        </g>
      )}

      {d.backdrop === "mandapam" && (
        <g>
          {/* Cloth behind, four carved pillars and a stepped roof */}
          <rect x={r1(left + 16)} y={top + 40} width={r1(span - 32)} height={DECK - top - 40} fill={drape} />
          {Array.from({ length: pleats }, (_, i) => (
            <rect key={i} x={r1(left + 16 + ((span - 32) / pleats) * i)} y={top + 40} width={r1((span - 32) / pleats)} height={DECK - top - 40} fill="url(#stage-pleat)" />
          ))}
          <path d={`M${r1(left - 6)} ${top + 44}L${r1(left + span * 0.12)} ${top + 18}H${r1(left + span * 0.88)}L${r1(left + span + 6)} ${top + 44}Z`} fill={tone(GOLD, -0.3)} stroke={GOLD} strokeWidth="2" />
          <path d={`M${r1(left + span * 0.16)} ${top + 18}L${r1(CX - span * 0.1)} ${top - 6}H${r1(CX + span * 0.1)}L${r1(left + span * 0.84)} ${top + 18}Z`} fill={tone(GOLD, -0.15)} stroke={GOLD} strokeWidth="2" />
          <path d={`M${CX - 5} ${top - 6}Q${CX - 11} ${top - 16} ${CX} ${top - 30}Q${CX + 11} ${top - 16} ${CX + 5} ${top - 6}Z`} fill={GOLD} />
          {[0.02, 0.27, 0.73, 0.98].map((k) => (
            <g key={k} transform={`translate(${r1(left + span * k)} 0)`} fill={tone(GOLD, -0.05)} stroke={tone(GOLD, -0.35)} strokeWidth="1">
              <rect x="-7" y={top + 44} width="14" height={DECK - top - 44} />
              <rect x="-11" y={top + 44} width="22" height="9" />
              <rect x="-10" y={r1((top + DECK) / 2)} width="20" height="7" />
              <rect x="-12" y={DECK - 14} width="24" height="14" />
            </g>
          ))}
        </g>
      )}
      {d.backdrop === "ring" && (
        <g>
          {[-1, 1].map((side) => (
            <rect key={side} x={r1(CX + side * span * 0.36 - span * 0.09)} y={r1(top + d.height * FT * 0.22)} width={r1(span * 0.18)} height={r1(d.height * FT * 0.78)} rx={r1(span * 0.09)} fill={tone(drape, -0.06)} />
          ))}
          <circle cx={CX} cy={r1(DECK - ringR)} r={r1(ringR)} fill={drape} stroke={GOLD} strokeWidth="6" />
          <circle cx={CX} cy={r1(DECK - ringR)} r={r1(ringR * 0.88)} fill="none" stroke={GOLD} strokeOpacity="0.5" />
        </g>
      )}

      {/* Beams from the top corners */}
      {has("spotlights") &&
        [-1, 1].map((side) => (
          <g key={side}>
            <path d={`M${CX + side * (W / 2 - 24)} 8L${r1(CX + side * half * 0.75)} ${DECK}H${r1(CX - side * half * 0.1)}Z`} fill={tone(near, 0.6)} fillOpacity="0.16" />
            <path d={`M${CX + side * (W / 2 - 120)} 8L${r1(CX + side * half)} ${DECK}H${r1(CX + side * half * 0.3)}Z`} fill={tone(near, 0.6)} fillOpacity="0.13" />
            <circle cx={CX + side * (W / 2 - 24)} cy="8" r="24" fill="url(#stage-light)" />
            <circle cx={CX + side * (W / 2 - 120)} cy="8" r="20" fill="url(#stage-light)" />
          </g>
        ))}

      {/* Marigold strings hanging across the backdrop */}
      {has("strings") &&
        Array.from({ length: Math.max(6, Math.round(span / 30)) }, (_, i, ) => {
          const n = Math.max(6, Math.round(span / 30));
          const x = left + (span / (n - 1)) * i;
          const beads = 6 + Math.round(Math.abs(i - (n - 1) / 2) * (14 / n)) + (i % 2) * 2;
          return Array.from({ length: beads }, (_, j) => (
            <circle key={`${i}-${j}`} cx={r1(x)} cy={top + 8 + j * 9} r="4.6" fill={j % 4 === 3 ? "#fffdf4" : flowersOn ? flower : colours.marigold} stroke="#000" strokeOpacity="0.12" />
          ));
        })}

      {/* Fairy lights: falling strings behind everything on the deck */}
      {has("lights") &&
        Array.from({ length: Math.round(span / 34) }, (_, i, ) => {
          const x = left + 17 + i * 34;
          const drops = 4 + Math.floor(scatter(i + 7) * 4);
          return (
            <g key={i}>
              <line x1={r1(x)} x2={r1(x)} y1={top} y2={top + drops * 20} stroke="#ffe9ae" strokeOpacity="0.5" />
              {Array.from({ length: drops }, (_, j) => (
                <circle key={j} cx={r1(x)} cy={top + 14 + j * 20} r="8" fill="url(#stage-light)" />
              ))}
            </g>
          );
        })}

      {/* Flowers along the top and down both sides */}
      {flowersOn && (
        <g>
          {(d.backdrop === "drape" || d.backdrop === "floral") &&
            Array.from({ length: Math.round(span / 46) + 1 }, (_, i, ) => (
              <Bunch key={i} x={left + (span / Math.round(span / 46)) * i} y={top + 2} rx={26} ry={13} color={flower} seed={i * 17 + 5} count={13} />
            ))}
          {[-1, 1].map((side) => (
            <Bunch key={side} x={CX + side * (back - 4)} y={d.backdrop === "arch" || d.backdrop === "ring" ? DECK - 60 : top + 58} rx={20} ry={62} color={flower} seed={side + 60} count={34} />
          ))}
          {d.backdrop === "arch" && <Bunch x={CX} y={top + 6} rx={span * 0.12} ry={15} color={flower} seed={77} count={26} />}
          {d.backdrop === "mandapam" && <Bunch x={CX} y={top + 44} rx={span * 0.42} ry={11} color={flower} seed={91} count={Math.round(span / 7)} />}
          {d.backdrop === "ring" &&
            [-0.95, -0.55, 0.2, 0.6].map((a, i) => (
              <Bunch key={a} x={CX + Math.cos(a * Math.PI) * ringR} y={DECK - ringR + Math.sin(a * Math.PI) * ringR} rx={24} ry={24} color={flower} seed={i * 31 + 400} count={22} />
            ))}
          {d.flowers === "fresh" &&
            (d.backdrop === "drape" || d.backdrop === "floral") &&
            // Strings of jasmine
            [-0.8, -0.68, 0.68, 0.8].map((k, n) => (
              <g key={k}>
                {Array.from({ length: 9 }, (_, j) => (
                  <circle key={j} cx={r1(CX + back * k)} cy={top + 26 + j * 9} r="3.6" fill={j === 8 ? flower : "#fffdf4"} opacity={j < 7 + (n % 2) * 2 ? 1 : 0.9} />
                ))}
              </g>
            ))}
        </g>
      )}

      {/* Gold elephant caparisons, hung high on the backdrop */}
      {has("nettipattam") &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(${r1(CX + side * back * 0.56)} ${r1(top + d.height * FT * 0.36)})`}>
            <path d="M-19 -26Q0 -38 19 -26L21 6Q10 26 0 48Q-10 26 -21 6Z" fill="#d9a62e" stroke="#8a5f12" strokeWidth="1.5" />
            <path d="M-16 -18H16M-17 -9H17M-17 0H17M-15 9H15M-11 18H11M-7 27H7" stroke="#8a5f12" strokeWidth="3.4" strokeDasharray="0.1 5" strokeLinecap="round" />
            <circle cy="-20" r="6" fill="#f3cf62" stroke="#8a5f12" />
            <circle cx="-9" cy="-4" r="5" fill="#f3cf62" stroke="#8a5f12" />
            <circle cx="9" cy="-4" r="5" fill="#f3cf62" stroke="#8a5f12" />
            <circle cy="13" r="4.5" fill="#f3cf62" stroke="#8a5f12" />
            <path d="M-19 -26Q0 -38 19 -26" fill="none" stroke="#b3202e" strokeWidth="4" />
          </g>
        ))}

      {/* Names, on a small panel so they read on any colour */}
      {names && (
        <g transform={`translate(${CX} ${r1(top + d.height * FT * 0.36)})`} className="font-display">
          <rect x={r1(-names.length * 8 - 24)} y="-24" width={r1(names.length * 16 + 48)} height="44" rx="22" fill="#fffaf0" stroke={GOLD} strokeWidth="2" />
          <text y="9" textAnchor="middle" fontSize="30" fontWeight="600" fill="#5a3d12" textLength={names.length > 14 ? r1(names.length * 15.5) : undefined} lengthAdjust="spacingAndGlyphs">
            {names}
          </text>
        </g>
      )}

      {/* Balloons climbing one side */}
      {has("balloons") &&
        Array.from({ length: 46 }, (_, i) => {
          const t = i / 45;
          const a = Math.PI * (0.98 - t * 0.62);
          const x = CX + Math.cos(a) * back * 1.02 + (scatter(i + 11) - 0.5) * 34;
          const y = DECK - 10 - Math.sin(t * Math.PI * 0.5) * (d.height * FT - 14) + (scatter(i + 71) - 0.5) * 30;
          const c = [drape, flowersOn ? flower : "#f2d0cd", "#fffaf0", GOLD][i % 4];
          const r = 9 + scatter(i + 31) * 9;
          return (
            <g key={i}>
              <circle cx={r1(x)} cy={r1(y)} r={r1(r)} fill={c} stroke="#000" strokeOpacity="0.14" />
              <ellipse cx={r1(x - r * 0.35)} cy={r1(y - r * 0.4)} rx={r1(r * 0.24)} ry={r1(r * 0.34)} fill="#fff" fillOpacity="0.55" />
            </g>
          );
        })}

      {/* Deck */}
      <path d={`M${CX - half} ${DECK}H${CX + half}L${CX + half + 14} ${FLOOR}H${CX - half - 14}Z`} fill="#efe6d2" />
      <rect x={CX - half} y={DECK} width={half * 2} height="5" fill={GOLD} />
      <path d={`M${CX - half - 12} ${FLOOR - 6}H${CX + half + 12}`} stroke={GOLD} strokeWidth="1.5" />

      {has("chandelier") && (
        <g transform={`translate(${CX} ${top + 6})`}>
          <line y1={-top} y2="22" stroke={GOLD} strokeWidth="2" />
          <path d="M-44 34Q0 66 44 34M-28 24Q0 46 28 24" fill="none" stroke={GOLD} strokeWidth="3" />
          {[-44, -28, -12, 12, 28, 44].map((x) => (
            <g key={x}>
              <circle cx={x} cy={Math.abs(x) === 28 ? 18 : 30} r="13" fill="url(#stage-light)" />
              <path d={`M${x} ${Math.abs(x) === 28 ? 30 : 42}v9`} stroke="#fff" strokeOpacity="0.85" strokeWidth="2" />
            </g>
          ))}
          <path d="M-10 50L0 72L10 50Z" fill="#fff" fillOpacity="0.8" />
        </g>
      )}

      {has("pillars") &&
        [-1, 1].map((side) => {
          const x = CX + side * half * 0.7;
          return (
            <g key={side}>
              <path d={`M${x - 13} ${DECK}L${x - 9} ${DECK - 62}H${x + 9}L${x + 13} ${DECK}Z`} fill="#f7f1e2" stroke={GOLD} strokeWidth="1.5" />
              <Bunch x={x} y={DECK - 78} rx={27} ry={21} color={flowersOn ? flower : "#7f9a77"} seed={side + 200} count={30} />
            </g>
          );
        })}

      {has("lamps") &&
        [-1, 1].map((side) => {
          const x = CX + side * Math.min(96, half * 0.52);
          return (
            <g key={side} transform={`translate(${x} ${DECK})`} fill="#c99a3c">
              <ellipse cy="-3" rx="17" ry="5" />
              <rect x="-2.5" y="-74" width="5" height="72" />
              <ellipse cy="-24" rx="7" ry="4" />
              <ellipse cy="-46" rx="7" ry="4" />
              <path d="M-19 -76Q0 -62 19 -76L14 -80H-14Z" />
              <path d="M-2 -80L0 -98L2 -80Z" />
              {[-15, 0, 15].map((dx) => (
                <g key={dx}>
                  <circle cx={dx} cy="-84" r="13" fill="url(#stage-light)" />
                  <path d={`M${dx} -92q5 7 0 11q-5 -4 0 -11Z`} fill="#fff2bf" />
                </g>
              ))}
            </g>
          );
        })}

      {/* Temple umbrellas */}
      {has("umbrellas") &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(${r1(CX + side * half * 0.86)} ${DECK})`}>
            <rect x="-2" y="-150" width="4" height="150" fill={tone(GOLD, -0.2)} />
            {["#b3202e", "#e8951c", "#3e6b45"].map((c, i) => (
              <g key={c} transform={`translate(0 ${-112 - i * 20}) scale(${1 - i * 0.24})`}>
                <path d="M-36 0Q-32 -30 0 -34Q32 -30 36 0Z" fill={c} stroke={GOLD} strokeWidth="1.5" />
                <path d="M-36 0H36" stroke={GOLD} strokeWidth="4" />
                <path d="M-34 4H34" stroke="#f3cf62" strokeWidth="6" strokeDasharray="2 4" />
              </g>
            ))}
            <circle cy="-190" r="4" fill="#f3cf62" />
          </g>
        ))}

      {d.seat === "thrones" &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(${CX + side * 33} ${DECK})`} stroke={GOLD}>
            <path d="M-24 -12V-66Q-24 -84 -12 -86Q-4 -88 0 -98Q4 -88 12 -86Q24 -84 24 -66V-12Z" fill="#fbf4e4" strokeWidth="3" />
            <path d="M-15 -36V-66Q-13 -76 0 -80Q13 -76 15 -66V-36Z" fill={colours.maroon} strokeWidth="1" />
            <rect x="-22" y="-34" width="44" height="18" rx="6" fill={tone(colours.maroon, 0.12)} strokeWidth="1.5" />
            <path d="M-30 -44q7 -5 9 3v26h-9ZM30 -44q-7 -5 -9 3v26h9Z" fill="#fbf4e4" strokeWidth="2" />
            <path d="M-21 -12v11M21 -12v11" strokeWidth="4" />
          </g>
        ))}
      {d.seat === "swing" && (
        <g transform={`translate(${CX} ${DECK})`}>
          <path d={`M-74 0V-128M74 0V-128M-84 -128H84`} stroke="#8d6b3a" strokeWidth="7" strokeLinecap="round" />
          <path d="M-52 -124V-34M52 -124V-34" stroke={GOLD} strokeWidth="2.5" strokeDasharray="5 2" />
          <rect x="-60" y="-36" width="120" height="9" rx="3" fill="#6e4a22" stroke={GOLD} strokeWidth="1" />
          <rect x="-52" y="-46" width="104" height="11" rx="5" fill={tone(drape, d.drape === "white" || d.drape === "ivory" ? -0.12 : 0.25)} />
          <path d="M-56 -44V-66Q0 -80 56 -66V-44" fill="none" stroke="#6e4a22" strokeWidth="5" />
          {flowersOn &&
            [-52, 52].map((x) =>
              Array.from({ length: 9 }, (_, j) => <circle key={`${x}${j}`} cx={x} cy={-122 + j * 9.5} r="5" fill={j % 3 === 2 ? "#fffdf4" : flower} stroke="#000" strokeOpacity="0.12" />),
            )}
          {flowersOn && <Bunch x={0} y={-128} rx={78} ry={9} color={flower} seed={510} count={40} />}
        </g>
      )}
      {d.seat === "sofa" && (
        <g transform={`translate(${CX} ${DECK})`}>
          <path d="M-62 -14V-52Q-62 -74 -40 -74Q-18 -74 0 -84Q18 -74 40 -74Q62 -74 62 -52V-14Z" fill="#fbf4e4" stroke={GOLD} strokeWidth="3" />
          <path d="M-46 -34V-50Q-44 -62 0 -66Q44 -62 46 -50V-34Z" fill={tone(drape, d.drape === "white" || d.drape === "ivory" ? -0.08 : 0.25)} opacity="0.8" />
          <rect x="-58" y="-34" width="116" height="20" rx="7" fill="#fffaf0" stroke={GOLD} strokeWidth="1.5" />
          <path d="M-70 -46q9 -6 14 3v31h-14ZM70 -46q-9 -6 -14 3v31h14Z" fill="#fbf4e4" stroke={GOLD} strokeWidth="2.5" />
          <path d="M-60 -12v11M60 -12v11" stroke={GOLD} strokeWidth="4" />
        </g>
      )}

      {/* Steps and the flower-lined path in front */}
      <path d={`M${CX - 46} ${DECK + 14}H${CX + 46}V${DECK + 27}H${CX + 54}V${FLOOR}H${CX - 54}V${DECK + 27}H${CX - 46}Z`} fill="#dccfb2" stroke={GOLD} strokeWidth="1" />
      {(has("pathway") || has("pookalam")) && <path d={`M${CX - 50} ${FLOOR}H${CX + 50}L${CX + 92} ${H}H${CX - 92}Z`} fill={carpet} />}
      {has("pathway") && (
        <g>
          {[-1, 1].map((side) =>
            Array.from({ length: 11 }, (_, i) => (
              <Blossom key={`${side}${i}`} x={CX + side * (56 + i * 4.2)} y={FLOOR + 5 + i * 7} r={5.5 + i * 0.35} color={flowersOn ? (i % 3 ? flower : "#fffdf4") : "#7f9a77"} />
            )),
          )}
        </g>
      )}

      {has("pookalam") && (
        <g transform={`translate(${CX} ${FLOOR + 42})`}>
          {[
            ["#3e6b45", 1],
            ["#e8951c", 0.86],
            ["#b3202e", 0.7],
            ["#fffdf4", 0.55],
            ["#f0c838", 0.4],
            ["#6b1e2a", 0.22],
          ].map(([c, k]) => (
            <ellipse key={c} rx={r1(76 * Number(k))} ry={r1(24 * Number(k))} fill={String(c)} />
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <ellipse key={i} cx={r1(Math.cos(a) * 59)} cy={r1(Math.sin(a) * 18.6)} rx="7" ry="3.4" fill="#f0c838" />;
          })}
        </g>
      )}

      {has("diyas") &&
        Array.from({ length: Math.floor(half / 26) }, (_, i) => 62 + i * 26)
          .filter((x) => x < half)
          .flatMap((x) => [-x, x])
          .map((x) => (
            <g key={x} transform={`translate(${CX + x} ${FLOOR - 1})`}>
              <circle cy="-9" r="11" fill="url(#stage-light)" />
              <path d="M-7 -5H7Q5 2 0 2Q-5 2 -7 -5Z" fill="#a8542c" />
              <path d="M0 -13q3.4 4.6 0 7.5q-3.4 -2.9 0 -7.5Z" fill="#fff2bf" />
            </g>
          ))}

      {/* Banana plants tied at both ends, as at a Kerala wedding */}
      {has("banana") &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(${CX + side * (half + 8)} ${FLOOR + 4}) scale(${side} 1)`}>
            <path d="M-7 0Q-4 -70 -5 -128H5Q5 -70 8 0Z" fill="#8fa35a" stroke="#5f7038" />
            {[
              [-78, -168],
              [-50, -206],
              [-6, -222],
              [40, -208],
              [70, -172],
            ].map(([x, y]) => (
              <path key={x} d={`M0 -126Q${x * 0.35 - 14} ${y + 6} ${x} ${y}Q${x * 0.5 + 16} ${y + 34} 0 -126Z`} fill={x % 4 === 0 ? "#4c7d3e" : "#5d9148"} stroke="#38612d" />
            ))}
            <path d="M2 -122Q22 -112 20 -92" fill="none" stroke="#5f7038" strokeWidth="3" />
            {[0, 1, 2, 3].map((j) => (
              <path key={j} d={`M${12 - j} ${-100 + j * 9}q8 8 17 0q-2 9 -9 9q-6 0 -8 -9Z`} fill="#d9b93a" stroke="#a5851f" strokeWidth="0.8" />
            ))}
          </g>
        ))}

      {has("palms") &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(${CX + side * Math.min(half + 34, W / 2 - 40)} ${FLOOR + 24})`}>
            {[-62, -36, -12, 12, 36, 62].map((a) => (
              <path key={a} d="M0 -24Q-9 -62 0 -104Q9 -62 0 -24Z" fill={a % 24 === 0 ? "#4d7a4b" : "#3f6b45"} stroke="#2c4d33" strokeWidth="0.8" transform={`rotate(${a} 0 -24)`} />
            ))}
            <path d="M-17 -28H17L12 0H-12Z" fill="#f7f1e2" stroke={GOLD} strokeWidth="1.5" />
          </g>
        ))}

      {has("sparklers") &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(${r1(CX + side * Math.min(half * 0.42, 130))} ${FLOOR + 8})`}>
            <circle cy="-40" r="46" fill="url(#stage-light)" opacity="0.6" />
            {Array.from({ length: 34 }, (_, i) => {
              const x = (scatter(i + 5) - 0.5) * 52;
              const y = -14 - scatter(i + 55) * 96;
              return <line key={i} x1={r1(x * 0.55)} y1={r1(y + 12)} x2={r1(x)} y2={r1(y)} stroke={i % 3 ? "#ffe7a0" : "#fff"} strokeWidth="1.8" strokeLinecap="round" />;
            })}
            <rect x="-7" y="-12" width="14" height="12" fill="#2b2b2b" />
          </g>
        ))}

      {has("cake") && (
        <g transform={`translate(${CX + 158} ${FLOOR + 48})`}>
          <path d="M-40 -34H40L46 0H-46Z" fill="#fffaf0" />
          <path d="M-40 -34H40L41 -27H-41Z" fill={drape} stroke={GOLD} strokeWidth="1" />
          <g stroke={GOLD} strokeWidth="1">
            <rect x="-21" y="-50" width="42" height="16" rx="2" fill="#fff" />
            <rect x="-15" y="-64" width="30" height="14" rx="2" fill={flowersOn ? tone(flower, 0.5) : "#f9e4e0"} />
            <rect x="-9" y="-76" width="18" height="12" rx="2" fill="#fff" />
          </g>
          <circle cy="-80" r="5" fill={flowersOn ? flower : GOLD} />
        </g>
      )}

      {/* The front row, seen from behind */}
      {has("chairs") &&
        [-1, 1].map((side) =>
          Array.from({ length: 5 }, (_, i) => (
            <g key={`${side}${i}`} transform={`translate(${CX + side * (126 + i * 62)} ${H})`}>
              <path d="M-19 0V-34Q-19 -44 -9 -44H9Q19 -44 19 -34V0Z" fill="#f7f1e2" stroke="#cbbf9f" />
              <path d="M-19 -26H19V-14H-19Z" fill={drape} />
              <path d="M0 -20l-10 -7v14ZM0 -20l10 -7v14Z" fill={tone(drape, d.drape === "white" ? -0.12 : 0.2)} />
            </g>
          )),
        )}

      {has("board") && (
        <g transform={`translate(${CX + Math.min(half + 62, W / 2 - 50)} ${FLOOR + 20})`}>
          <path d="M-24 0L-8 -96M24 0L8 -96" stroke="#8d6b3a" strokeWidth="4" />
          <rect x="-36" y="-104" width="72" height="66" rx="33" fill="#fffaf0" stroke={GOLD} strokeWidth="3" />
          <path d="M0 -60c-14 -9 -11 -22 -3 -22q3 0 3 4q0 -4 3 -4c8 0 11 13 -3 22Z" fill={flowersOn ? tone(flower, flower === "#ffffff" ? -0.25 : -0.05) : GOLD} />
          {flowersOn && <Bunch x={-26} y={-96} rx={16} ry={11} color={flower} seed={300} count={12} />}
        </g>
      )}

      {/* A person, five and a half feet tall */}
      <g transform={`translate(${Math.max(34, CX - half - 60)} ${FLOOR + 26})`} fill="#f5f1e8" fillOpacity="0.62">
        <circle cy="-101" r="9" />
        <path d="M-11 -88Q0 -94 11 -88L15 -50L10 -49L8 -66L12 0H-12L-8 -66L-10 -49L-15 -50Z" />
      </g>
    </svg>
  );
}
