import { colours, type StageDesign } from "@/data/designer";
import { Blossom, Bunch, CX, DECK, FLOOR, FT, GOLD, H, W, r1, scatter, tone } from "@/components/designer/stage-parts";
import { Behind, InFront, OnDeck } from "@/components/designer/stage-pieces";

function archPath(cx: number, width: number, top: number) {
  const half = width / 2;
  const spring = Math.min(top + half * 1.05, DECK - 10);
  return `M${r1(cx - half)} ${DECK}V${r1(spring)}Q${r1(cx - half)} ${r1(top + half * 0.25)} ${r1(cx)} ${r1(top)}Q${r1(cx + half)} ${r1(top + half * 0.25)} ${r1(cx + half)} ${r1(spring)}V${DECK}Z`;
}

export function StageDrawing({ design: d, label }: { design: StageDesign; label: string }) {
  const drape = colours[d.drape];
  const flower = colours[d.flower];
  const has = (p: StageDesign["pieces"][number]) => d.pieces.includes(p);

  const half = (d.width * FT) / 2;
  const back = half * 0.94; // the backdrop is a little narrower than the deck
  const left = CX - back;
  const top = DECK - d.height * FT;
  const span = back * 2;
  const pleats = Math.round(span / 14);
  const swags = Math.max(3, Math.round(span / 90));
  const flowersOn = d.flowers !== "none";
  /** Backdrops with gaps, where flowers sit low at the sides and on the crown. */
  const open = d.backdrop === "arch" || d.backdrop === "ring" || d.backdrop === "panels";
  const ring = Math.min((DECK - top) / 2, back);
  const pieces = { design: d, drape, flower, half, top };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full">
      <defs>
        <radialGradient id="stage-glow" cx="50%" cy="58%" r="62%">
          <stop offset="0" stopColor="#4a6a58" />
          <stop offset="0.55" stopColor="#21402f" />
          <stop offset="1" stopColor="#10231b" />
        </radialGradient>
        <linearGradient id="stage-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b3227" />
          <stop offset="1" stopColor="#0c1914" />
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
        <radialGradient id="stage-fog">
          <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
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
          <rect x={r1(left + 14)} y={top + 34} width={r1(span - 28)} height={DECK - top - 34} fill={tone(drape, -0.2)} fillOpacity="0.75" />
          {Array.from({ length: pleats }, (_, i) => (
            <rect key={i} x={r1(left + 14 + ((span - 28) / pleats) * i)} y={top + 34} width={r1((span - 28) / pleats)} height={DECK - top - 34} fill="url(#stage-pleat)" />
          ))}
          <path d={`M${r1(left - 10)} ${top + 36}L${r1(left + span * 0.2)} ${top + 6}H${r1(left + span * 0.8)}L${r1(left + span + 10)} ${top + 36}Z`} fill={drape} stroke={GOLD} strokeWidth="3" />
          <path d={`M${r1(CX - span * 0.16)} ${top + 6}Q${CX} ${top - 34} ${r1(CX + span * 0.16)} ${top + 6}Z`} fill={tone(drape, -0.08)} stroke={GOLD} strokeWidth="3" />
          <rect x={r1(left - 6)} y={top + 34} width={r1(span + 12)} height="8" fill={GOLD} />
          {[-1, -0.56, 0.56, 1].map((k) => (
            <g key={k} transform={`translate(${r1(CX + k * (back - 9))} 0)`}>
              <rect x="-8" y={top + 42} width="16" height={DECK - top - 42} fill={tone(drape, 0.2)} stroke={GOLD} strokeWidth="2" />
              <path d={`M-13 ${top + 48}H13M-13 ${DECK - 5}H13`} stroke={GOLD} strokeWidth="7" />
            </g>
          ))}
        </g>
      )}
      {d.backdrop === "ring" && (
        <g>
          <circle cx={CX} cy={r1(DECK - ring)} r={r1(ring - 4)} fill={drape} fillOpacity="0.9" stroke={GOLD} strokeWidth="7" />
          <circle cx={CX} cy={r1(DECK - ring)} r={r1(ring - 16)} fill="none" stroke={GOLD} strokeOpacity="0.6" />
          {[-1, 1].map((s) => (
            <path key={s} d={`M${r1(CX + s * ring * 0.3)} ${r1(DECK - ring * 1.93)}Q${r1(CX + s * ring * 1.3)} ${r1(DECK - ring)} ${r1(CX + s * ring * 1.05)} ${DECK}H${r1(CX + s * ring * 0.8)}Q${r1(CX + s * ring * 1.05)} ${r1(DECK - ring)} ${r1(CX + s * ring * 0.3)} ${r1(DECK - ring * 1.93)}Z`} fill={tone(drape, -0.12)} />
          ))}
        </g>
      )}
      {d.backdrop === "panels" &&
        [-2, 2, -1, 1, 0].map((n) => {
          const w = span / 5;
          const y = top + Math.abs(n) * d.height * 2.2;
          return (
            <g key={n}>
              <path d={`M${r1(CX + n * w - w / 2 + 3)} ${DECK}V${r1(y + 14)}Q${r1(CX + n * w)} ${r1(y - 14)} ${r1(CX + n * w + w / 2 - 3)} ${r1(y + 14)}V${DECK}Z`} fill={n % 2 ? tone(drape, -0.12) : drape} stroke={GOLD} strokeWidth="3" />
              <rect x={r1(CX + n * w - w / 2 + 13)} y={r1(y + 30)} width={r1(w - 26)} height={r1(DECK - y - 44)} fill="none" stroke={GOLD} strokeOpacity="0.7" />
            </g>
          );
        })}

      <Behind {...pieces} />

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
          {!open &&
            Array.from({ length: Math.round(span / 46) + 1 }, (_, i, ) => (
              <Bunch key={i} x={left + (span / Math.round(span / 46)) * i} y={top + 2} rx={26} ry={13} color={flower} seed={i * 17 + 5} count={13} />
            ))}
          {[-1, 1].map((side) => (
            <Bunch key={side} x={CX + side * (back - 4)} y={open ? DECK - 60 : top + 48} rx={20} ry={62} color={flower} seed={side + 60} count={34} />
          ))}
          {open && <Bunch x={CX} y={top + 6} rx={span * 0.12} ry={15} color={flower} seed={77} count={26} />}
          {d.flowers === "fresh" && d.backdrop !== "ring" && d.backdrop !== "panels" &&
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

      {has("sofa") && (
        <g transform={`translate(${CX} ${DECK})`}>
          <path d="M-62 -14V-52Q-62 -74 -40 -74Q-18 -74 0 -84Q18 -74 40 -74Q62 -74 62 -52V-14Z" fill="#fbf4e4" stroke={GOLD} strokeWidth="3" />
          <path d="M-46 -34V-50Q-44 -62 0 -66Q44 -62 46 -50V-34Z" fill={tone(drape, d.drape === "white" || d.drape === "ivory" ? -0.08 : 0.25)} opacity="0.8" />
          <rect x="-58" y="-34" width="116" height="20" rx="7" fill="#fffaf0" stroke={GOLD} strokeWidth="1.5" />
          <path d="M-70 -46q9 -6 14 3v31h-14ZM70 -46q-9 -6 -14 3v31h14Z" fill="#fbf4e4" stroke={GOLD} strokeWidth="2.5" />
          <path d="M-60 -12v11M60 -12v11" stroke={GOLD} strokeWidth="4" />
        </g>
      )}

      <OnDeck {...pieces} />

      {/* Steps and the flower-lined path in front */}
      <path d={`M${CX - 46} ${DECK + 14}H${CX + 46}V${DECK + 27}H${CX + 54}V${FLOOR}H${CX - 54}V${DECK + 27}H${CX - 46}Z`} fill="#dccfb2" stroke={GOLD} strokeWidth="1" />
      {has("pathway") && (
        <g>
          <path d={`M${CX - 50} ${FLOOR}H${CX + 50}L${CX + 127} ${H}H${CX - 127}Z`} fill={tone(drape, -0.06)} />
          {[-1, 1].map((side) =>
            Array.from({ length: 18 }, (_, i) => (
              <Blossom key={`${side}${i}`} x={CX + side * (56 + i * 4.2)} y={FLOOR + 5 + i * 7} r={5.5 + i * 0.35} color={flowersOn ? (i % 3 ? flower : "#fffdf4") : "#7f9a77"} />
            )),
          )}
        </g>
      )}

      {has("board") && (
        <g transform={`translate(${CX + Math.min(half + 62, W / 2 - 50)} ${FLOOR + 20})`}>
          <path d="M-24 0L-8 -96M24 0L8 -96" stroke="#8d6b3a" strokeWidth="4" />
          <rect x="-36" y="-104" width="72" height="66" rx="33" fill="#fffaf0" stroke={GOLD} strokeWidth="3" />
          <path d="M0 -60c-14 -9 -11 -22 -3 -22q3 0 3 4q0 -4 3 -4c8 0 11 13 -3 22Z" fill={flowersOn ? tone(flower, flower === "#ffffff" ? -0.25 : -0.05) : GOLD} />
          {flowersOn && <Bunch x={-26} y={-96} rx={16} ry={11} color={flower} seed={300} count={12} />}
        </g>
      )}

      <InFront {...pieces} />

      {/* A person, five and a half feet tall */}
      <g transform={`translate(${Math.max(34, CX - half - 60)} ${FLOOR + 26})`} fill="#f5f1e8" fillOpacity="0.62">
        <circle cy="-101" r="9" />
        <path d="M-11 -88Q0 -94 11 -88L15 -50L10 -49L8 -66L12 0H-12L-8 -66L-10 -49L-15 -50Z" />
      </g>
    </svg>
  );
}
