import type { ReactNode } from "react";
import type { PieceId, StageDesign } from "@/data/designer";
import { Blossom, Bunch, DECK, FLOOR, GOLD, CX, W, H, r1, scatter, tone } from "@/components/designer/stage-parts";

/*
 * The extra pieces a visitor can add, each drawn at the scale of the stage.
 * `Behind` stands at the back; `OnDeck` on and beside the stage; `InFront` on the ground nearest to us.
 */

type Props = { design: StageDesign; drape: string; flower: string; half: number; top: number };
const both = [-1, 1] as const;
const LEAF = "#5d8a55";

function layer(design: StageDesign) {
  return function Piece(id: PieceId, draw: () => ReactNode) {
    return design.pieces.includes(id) ? <g data-piece={id}>{draw()}</g> : null;
  };
}

export function Behind({ design, drape, half, top }: Props) {
  const piece = layer(design);
  const back = half * 0.94;
  const lanterns = Math.max(4, Math.round((back * 2) / 80));
  return (
    <>
      {piece("spotlights", () =>
        both.map((s) => (
          <g key={s}>
            {[0.15, 0.6].map((k) => (
              <path key={k} d={`M${r1(CX + s * (back + 26))} ${top - 24}L${r1(CX - s * half * k - 38)} ${DECK}H${r1(CX - s * half * k + 38)}Z`} fill="#fff3c9" fillOpacity="0.13" />
            ))}
            <path d={`M${r1(CX + s * (back + 26))} ${top - 24}V${FLOOR}`} stroke="#2d3b34" strokeWidth="5" />
            <rect x={r1(CX + s * (back + 26) - 13)} y={top - 36} width="26" height="20" rx="5" fill="#2d3b34" stroke={GOLD} />
            <circle cx={r1(CX + s * (back + 22))} cy={top - 24} r="22" fill="url(#stage-light)" />
          </g>
        )),
      )}
      {piece("ceiling", () =>
        both.map((s) =>
          [1, 0.62, 0.26].map((k, i) => (
            <path
              key={`${s}${k}`}
              d={`M${CX} ${top - 32}Q${r1(CX + s * back * k * 0.55)} ${top + 34} ${r1(CX + s * back * k)} ${top - 14}L${r1(CX + s * back * k)} ${top - 2}Q${r1(CX + s * back * k * 0.5)} ${top + 58} ${CX} ${top - 32}Z`}
              fill={tone(drape, i % 2 ? 0.25 : -0.06)}
              fillOpacity="0.92"
              stroke={GOLD}
              strokeWidth="1"
            />
          )),
        ),
      )}
      {piece("lanterns", () =>
        Array.from({ length: lanterns }, (_, i) => {
          const x = CX - back + ((back * 2) / lanterns) * (i + 0.5);
          const y = top + 34 + (i % 2) * 30;
          return (
            <g key={i} transform={`translate(${r1(x)} ${y})`}>
              <path d={`M0 ${top - y - 6}V-14`} stroke={GOLD} strokeWidth="1" />
              <circle r="26" fill="url(#stage-light)" />
              <path d="M-7 -12H7L10 -5V9L6 15H-6L-10 9V-5Z" fill="#ffe2a0" stroke="#9a6c22" strokeWidth="2" />
              <path d="M0 -12V15" stroke="#9a6c22" strokeWidth="1" />
            </g>
          );
        }),
      )}
      {piece("screen", () =>
        both.map((s) => (
          <g key={s} transform={`translate(${r1(CX + s * (half + 88))} 0)`}>
            <path d={`M-30 ${DECK - 80}V${FLOOR}M30 ${DECK - 80}V${FLOOR}`} stroke="#26332d" strokeWidth="5" />
            <rect x="-48" y={DECK - 146} width="96" height="68" rx="3" fill="#0a1420" stroke="#51625a" strokeWidth="3" />
            <rect x="-43" y={DECK - 141} width="86" height="58" fill="#30577c" />
            <path d={`M0 ${DECK - 96}c-22 -14 -17 -33 -5 -33q5 0 5 6q0 -6 5 -6c12 0 17 19 -5 33Z`} fill="#f6d2d6" />
          </g>
        )),
      )}
    </>
  );
}

export function OnDeck({ design, drape, flower, half }: Props) {
  const piece = layer(design);
  return (
    <>
      {piece("kuda", () =>
        both.map((s) => (
          <g key={s} transform={`translate(${r1(CX + s * half * 0.83)} ${DECK})`}>
            <path d="M0 0V-172" stroke="#b98a35" strokeWidth="4" />
            <path d="M-40 -140Q-34 -182 0 -186Q34 -182 40 -140Q0 -152 -40 -140Z" fill={s < 0 ? "#b3202e" : "#2f6b4a"} stroke={GOLD} strokeWidth="2" />
            <path d="M-14 -146Q-10 -178 0 -186Q10 -178 14 -146" fill="none" stroke={GOLD} strokeWidth="1.5" />
            {[-36, -24, -12, 0, 12, 24, 36].map((x) => (
              <path key={x} d={`M${x} ${-147 + Math.abs(x) / 6}v13`} stroke="#f0cd72" strokeWidth="3.5" strokeLinecap="round" />
            ))}
            <circle cy="-190" r="5" fill={GOLD} />
          </g>
        )),
      )}
      {piece("vazha", () =>
        both.map((s) => (
          <g key={s} transform={`translate(${r1(CX + s * (half + 24))} ${FLOOR + 4}) scale(${s} 1)`}>
            <path d="M-8 0Q-6 -80 -4 -150H5Q7 -80 9 0Z" fill="#8fa863" stroke="#6f8748" />
            {[[-52, -176], [-34, -206], [6, -218], [42, -204], [58, -168]].map(([x, y]) => (
              <path key={x} d={`M0 -148Q${r1(x * 0.3 - 9)} ${y - 8} ${x} ${y}Q${r1(x * 0.75 + 7)} ${y + 34} 0 -148Z`} fill={x % 4 ? "#4f8a4a" : LEAF} stroke="#3c6d3a" />
            ))}
            {/* The bunch */}
            <path d="M3 -146Q20 -138 18 -118" fill="none" stroke="#7b9550" strokeWidth="4" />
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={18} cy={-114 + i * 9} rx={13 - i * 1.5} ry="6" fill={i % 2 ? "#a9b845" : "#bccb55"} />
            ))}
            <path d="M18 -82q-6 8 0 16q6 -8 0 -16Z" fill="#7a2a3c" />
          </g>
        )),
      )}
      {piece("plants", () =>
        both.map((s) => (
          <g key={s} transform={`translate(${r1(CX + s * half * 0.9)} ${DECK})`}>
            {[-26, -15, -4, 8, 18, 28].map((x) => (
              <path key={x} d={`M0 -22Q${r1(x * 0.2)} -62 ${x} ${-66 + Math.abs(x) / 2}Q${r1(x * 0.9)} -36 0 -22Z`} fill={x % 3 ? LEAF : "#47764a"} />
            ))}
            <path d="M-13 -24H13L9 0H-9Z" fill="#c9774c" stroke="#a55b35" />
          </g>
        )),
      )}
      {piece("balloons", () =>
        both.map((s) => (
          <g key={s}>
            {Array.from({ length: 9 }, (_, i) => {
              const x = CX + s * (half + 8) + (scatter(i + 30) - 0.5) * 66;
              const y = DECK - 116 - scatter(i + 71) * 84;
              const color = [flower, drape, GOLD][i % 3];
              return (
                <g key={i}>
                  <path d={`M${r1(x)} ${r1(y + 17)}Q${r1(x)} ${DECK - 60} ${r1(CX + s * (half + 8))} ${DECK - 6}`} fill="none" stroke="#fff" strokeOpacity="0.35" />
                  <ellipse cx={r1(x)} cy={r1(y)} rx="14" ry="17" fill={color} stroke={tone(color, -0.18)} />
                  <ellipse cx={r1(x - 5)} cy={r1(y - 6)} rx="3" ry="5" fill="#fff" fillOpacity="0.65" />
                </g>
              );
            })}
          </g>
        )),
      )}
      {piece("para", () => (
        <g transform={`translate(${r1(CX - Math.min(128, half * 0.62))} ${DECK})`}>
          <path d="M-15 -26H15L12 0H-12Z" fill="#a8672f" stroke={GOLD} strokeWidth="2.5" />
          <path d="M-14 -26Q0 -44 14 -26Z" fill="#f0d489" />
          {[-7, 0, 7].map((x) => (
            <path key={x} d={`M0 -34Q${x} -50 ${x * 1.7} -58`} fill="none" stroke="#fff3cf" strokeWidth="3" />
          ))}
        </g>
      ))}
      {piece("swing", () => (
        <g transform={`translate(${CX} ${DECK})`}>
          <path d="M-84 0L-70 -148H70L84 0M-56 0L-70 -148M56 0L70 -148" fill="none" stroke="#8a5a2c" strokeWidth="6" strokeLinejoin="round" />
          <path d="M-48 -146V-26M48 -146V-26" stroke={GOLD} strokeWidth="2.5" strokeDasharray="5 2" />
          <path d="M-54 -62Q0 -78 54 -62V-34H-54Z" fill={tone(drape, -0.12)} stroke="#8a5a2c" strokeWidth="3" />
          <rect x="-58" y="-34" width="116" height="12" rx="4" fill="#a87038" stroke={GOLD} />
          {design.flowers !== "none" &&
            both.map((s) => Array.from({ length: 9 }, (_, i) => <Blossom key={`${s}${i}`} x={s * 48} y={-138 + i * 11} r={5.5} color={i % 3 ? flower : "#fffdf4"} />))}
          {design.flowers !== "none" && <Bunch x={0} y={-150} rx={66} ry={9} color={flower} seed={410} count={26} />}
        </g>
      ))}
      {piece("sparklers", () =>
        [-0.86, -0.42, 0.42, 0.86].map((k, n) => (
          <g key={k} transform={`translate(${r1(CX + half * k)} ${DECK})`}>
            <circle cy="-34" r="40" fill="url(#stage-light)" />
            {Array.from({ length: 22 }, (_, i) => {
              const lean = (scatter(i + n * 40) - 0.5) * 40;
              const rise = 50 + scatter(i + n * 40 + 11) * 58;
              return <path key={i} d={`M0 -8Q${r1(lean * 0.3)} ${r1(-rise)} ${r1(lean)} ${r1(-rise + Math.abs(lean) * 0.6)}`} fill="none" stroke={i % 3 ? "#ffe6a3" : "#fff"} strokeWidth="1.4" strokeOpacity="0.85" />;
            })}
            <rect x="-6" y="-9" width="12" height="9" rx="2" fill="#26332d" />
          </g>
        )),
      )}
      {piece("fog", () =>
        Array.from({ length: 11 }, (_, i) => (
          <ellipse key={i} cx={r1(CX - half + (half / 5) * i)} cy={DECK + 4 + scatter(i + 12) * 18} rx={r1(half * 0.22)} ry={13 + scatter(i + 40) * 9} fill="url(#stage-fog)" />
        )),
      )}
    </>
  );
}

export function InFront({ design, flower }: Props) {
  const piece = layer(design);
  const petals = design.flowers === "none" ? "#e8951c" : flower;
  return (
    <>
      {piece("cake", () => (
        <g transform={`translate(120 ${FLOOR + 88})`}>
          <path d="M-44 -42H44L50 0H-50Z" fill="#fbf4e4" stroke={GOLD} strokeWidth="1.5" />
          <path d="M-28 -42L-32 0M0 -42V0M28 -42L32 0" stroke="#d9c9a6" />
          {[[24, 16, -58], [17, 14, -72], [10, 13, -85]].map(([w, h, y]) => (
            <g key={y}>
              <rect x={-w} y={y} width={w * 2} height={h} rx="3" fill="#fffaf3" stroke={tone(petals, -0.1)} />
              <path d={`M${-w} ${y + 4}h${w * 2}`} stroke={petals} strokeWidth="3" />
            </g>
          ))}
          <path d="M0 -87c-9 -6 -7 -14 -2 -14q2 0 2 2q0 -2 2 -2c5 0 7 8 -2 14Z" fill="#c9414f" />
        </g>
      ))}
      {piece("frame", () => (
        <g transform={`translate(${W - 112} ${FLOOR + 96})`}>
          <path d="M-46 -116H46V-6H-46ZM-34 -104V-18H34V-104Z" fill={GOLD} fillRule="evenodd" stroke="#8f6c22" />
          <path d="M-38 -6V4M38 -6V4" stroke="#8f6c22" strokeWidth="5" />
          <Bunch x={-38} y={-106} rx={24} ry={15} color={petals} seed={510} count={18} />
          <Bunch x={38} y={-16} rx={22} ry={14} color={petals} seed={540} count={16} />
        </g>
      ))}
      {piece("urli", () =>
        both.map((s) => (
          <g key={s} transform={`translate(${CX + s * 172} ${FLOOR + 66})`}>
            <path d="M-32 -12Q-28 8 0 8Q28 8 32 -12Z" fill="#b5822f" stroke="#7d5617" />
            <ellipse cy="-12" rx="33" ry="9" fill="#d3a548" />
            <ellipse cy="-12" rx="28" ry="6.5" fill="#33606a" />
            {[-18, -9, 1, 10, 19].map((x, i) => (
              <Blossom key={x} x={x} y={-12 + (i % 2) * 3} r={5} color={i % 2 ? "#fffdf4" : petals} />
            ))}
          </g>
        )),
      )}
      {piece("pookalam", () => (
        <g transform={`translate(${CX} ${FLOOR + 92}) scale(1 0.32)`}>
          {[[92, "#e8951c"], [78, "#f2cf3f"], [63, "#b3202e"], [47, "#fffdf4"], [31, "#6d4a8c"], [16, "#f2cf3f"]].map(([r, c]) => (
            <circle key={r} r={r} fill={String(c)} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cy="-70" rx="9" ry="16" fill="#4f8a4a" transform={`rotate(${i * 30})`} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cy="-40" rx="8" ry="14" fill="#e2701f" transform={`rotate(${i * 45})`} />
          ))}
        </g>
      ))}
      {piece("chairs", () =>
        both.map((s) =>
          [0, 1, 2, 3].map((i) => (
            <g key={`${s}${i}`} transform={`translate(${CX + s * (222 + i * 42)} ${H - 8})`}>
              <path d="M-13 -30V-54Q0 -62 13 -54V-30Z" fill="#fbf4e4" stroke={GOLD} strokeWidth="2" />
              <rect x="-15" y="-30" width="30" height="8" rx="3" fill="#efe3c8" stroke={GOLD} />
              <path d="M-13 -22V0M13 -22V0" stroke={GOLD} strokeWidth="3" />
              <path d="M-13 -44H13" stroke={petals} strokeWidth="5" />
            </g>
          )),
        ),
      )}
      {piece("entry", () => (
        <g>
          <path d={`M${CX - 128} ${FLOOR + 76}V286Q${CX - 128} 212 ${CX} 206Q${CX + 128} 212 ${CX + 128} 286V${FLOOR + 76}`} fill="none" stroke={GOLD} strokeWidth="5" />
          {Array.from({ length: 34 }, (_, i) => {
            const a = Math.PI * (i / 33);
            return <Blossom key={i} x={CX - Math.cos(a) * 128} y={286 - Math.sin(a) * 80} r={8 + scatter(i + 620) * 4} color={i % 4 === 0 ? LEAF : i % 4 === 2 ? tone(petals, 0.35) : petals} />;
          })}
          {both.map((s) => (
            <g key={s}>
              <Bunch x={CX + s * 128} y={318} rx={13} ry={42} color={petals} seed={s + 660} count={22} />
              <Bunch x={CX + s * 128} y={FLOOR + 68} rx={24} ry={13} color={petals} seed={s + 690} count={18} />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
