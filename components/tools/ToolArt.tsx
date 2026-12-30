import type { JSX, ReactNode } from 'react'
import { QueueArt, RingArt, SortArt, StackArt } from './ToolGlyph'
import { QueenShape } from '@/components/challenge/trees'

// The big glass pictures on /tools. Parts marked data-lift or data-slide move when a
// card is touched (see Tools.module.css).

type Hue = [string, string, string]
const VIOLET: Hue = ['#a98bff', '#7c4dff', '#6236df'], CYAN: Hue = ['#6fe0f5', '#12b5d6', '#0b93b0'], GOLD: Hue = ['#ffd98a', '#f7ab2c', '#dd8c0c'], PINK: Hue = ['#ffa9c9', '#ee4f8b', '#c93470'], MINT: Hue = ['#8df0c8', '#22b889', '#128c65'], PALE: Hue = ['#fbf9ff', '#ddd3fb', '#c4b5f4']
const PANE = 'rgba(255,255,255,.24)', EDGE = 'color-mix(in srgb, var(--accent) 55%, white)'

function Iso({ x, y, s, hue, d = 0.62, text, o }: { x: number; y: number; s: number; hue: Hue; d?: number; text?: string; o?: number }) {
  const h = s * 0.5, t = s * d
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round" stroke="rgba(255,255,255,.75)" strokeWidth="1" opacity={o}>
      <path d={`M0 0L${s} ${h}V${h + t}L0 ${2 * h + t}L${-s} ${h + t}V${h}Z`} fill={hue[1]} />
      <path d={`M0 ${2 * h}L${s} ${h}V${h + t}L0 ${2 * h + t}Z`} fill={hue[2]} />
      <path d={`M0 0L${s} ${h}L0 ${2 * h}L${-s} ${h}Z`} fill={hue[0]} />
      {text && <text transform={`matrix(.89 -.445 0 1 ${s / 2} ${h * 1.5 + t / 2})`} textAnchor="middle" dominantBaseline="central" fontSize={Math.min(t * 0.86, s * 0.72)} fontWeight="800" fill="#fff" stroke="none">{text}</text>}
    </g>
  )
}
const Pic = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 300 250" aria-hidden="true">{children}</svg>
const Wire = ({ d, c = '#f0a019', w = 4 }: { d: string; c?: string; w?: number }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
/** a flat glass plate lying in the same view as the blocks */
const Plate = ({ cx = 150, cy = 150, a = 130, b = 0, k = 65 }: { cx?: number; cy?: number; a?: number; b?: number; k?: number }) => <path d={`M${cx - a} ${cy - b}L${cx} ${cy - k}L${cx + a} ${cy + b}V${cy + b + 12}L${cx} ${cy + k + 12}L${cx - a} ${cy - b + 12}Z`} fill={PANE} stroke={EDGE} strokeWidth="1.6" strokeLinejoin="round" />

const ArrayArt = () => <Pic><path d="M14 158L204 63L286 104V122L96 217L14 176Z" fill={PANE} stroke={EDGE} strokeWidth="1.6" strokeLinejoin="round" />{[4, 3, 2, 1, 0].map((i) => <g key={i} data-lift={i === 2 || undefined}><Iso x={76 + i * 37} y={136 - i * 18.5 - (i === 2 ? 52 : 0)} s={27} d={0.8} hue={i === 2 ? GOLD : i % 2 ? CYAN : VIOLET} text={String((i + 1) * 10)} /></g>)}</Pic>
const LinkedArt = () => <Pic><Wire d="M74 150C98 178 112 92 142 108" /><Wire d="M168 118C194 146 200 62 232 78" /><Wire d="M133 100l11 8-9 10M223 70l11 8-9 10" /><Iso x={48} y={118} s={34} d={0.85} hue={VIOLET} text="7" /><Iso x={150} y={82} s={34} d={0.85} hue={CYAN} text="3" /><g data-lift><Iso x={250} y={34} s={34} d={0.85} hue={GOLD} text="9" /></g><Wire d="M22 212l250-124" c={EDGE} w={1.6} /></Pic>
const SearchArt = () => <Pic>{[6, 5, 4, 3, 2, 1, 0].map((i) => <Iso key={i} x={50 + i * 34} y={158 - i * 17 - (i === 3 ? 18 : 0)} s={22} d={0.9} hue={i === 3 ? GOLD : i < 3 ? PALE : i % 2 ? VIOLET : CYAN} o={i < 3 ? 0.6 : 1} />)}<g data-slide><circle cx="152" cy="98" r="44" fill="rgba(255,255,255,.3)" stroke={EDGE} strokeWidth="8" /><path d="M184 131l37 40" stroke="#6236df" strokeWidth="15" strokeLinecap="round" /><path d="M126 84a32 32 0 0 1 20-17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></g></Pic>
const Disk = ({ x, y, r, hue }: { x: number; y: number; r: number; hue: Hue }) => <g stroke="rgba(255,255,255,.75)" strokeWidth="1"><path d={`M${x - r} ${y}v17a${r} ${r * 0.42} 0 0 0 ${2 * r} 0v-17z`} fill={hue[1]} /><ellipse cx={x} cy={y} rx={r} ry={r * 0.42} fill={hue[0]} /><ellipse cx={x} cy={y} rx={r * 0.17} ry={r * 0.08} fill={hue[2]} stroke="none" /></g>
const Pole = ({ x, y, h }: { x: number; y: number; h: number }) => <path d={`M${x} ${y}v${-h}`} stroke={EDGE} strokeWidth="9" strokeLinecap="round" />
const HanoiArt = () => <Pic><path d="M12 176L150 107L288 176L150 245Z" fill={PANE} stroke={EDGE} strokeWidth="1.6" strokeLinejoin="round" /><Pole x={150} y={140} h={84} /><Pole x={226} y={178} h={84} /><Disk x={226} y={166} r={34} hue={CYAN} /><Pole x={78} y={178} h={116} /><Disk x={78} y={164} r={46} hue={VIOLET} /><Disk x={78} y={146} r={36} hue={MINT} /><g data-lift><Disk x={78} y={88} r={26} hue={GOLD} /></g></Pic>
const QueensArt = () => <Pic>{[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <Iso key={`${r}${c}`} x={150 + (c - r) * 33} y={92 + (c + r) * 16.5} s={32} d={0.24} hue={(r + c) % 2 ? VIOLET : PALE} />))}{[[0, 1], [1, 3], [2, 0], [3, 2]].map(([r, c]) => <g key={r} data-lift={r === 0 || undefined}><g transform={`translate(${150 + (c - r) * 33 - 23} ${92 + (c + r) * 16.5 - 24 - (r ? 0 : 40)}) scale(.96)`}><QueenShape /></g></g>)}</Pic>
const HuffmanArt = () => <Pic><Wire d="M150 62L86 122M150 62L214 122M214 132L176 194M214 132L252 194" w={6} /><Iso x={150} y={26} s={30} d={0.8} hue={CYAN} text="11" /><Iso x={86} y={102} s={30} d={0.8} hue={VIOLET} text="A" /><Iso x={214} y={96} s={28} d={0.8} hue={CYAN} text="6" /><Iso x={172} y={172} s={27} d={0.8} hue={VIOLET} text="B" /><g data-lift><Iso x={254} y={122} s={27} d={0.8} hue={GOLD} text="R" /></g>{([[106, 84, '0'], [194, 84, '1']] as const).map(([x, y, t]) => <text key={t} x={x} y={y} fontSize="21" fontWeight="800" textAnchor="middle" fill="var(--foreground)">{t}</text>)}</Pic>
const InfixArt = () => <Pic>{(['A', '+', 'B'] as const).map((t, i) => <Iso key={i} x={62 + i * 64} y={62 - i * 20 + 10} s={29} d={0.85} hue={t === '+' ? GOLD : i ? CYAN : VIOLET} text={t} />)}<g data-slide><Wire d="M158 118C196 122 206 134 200 156M190 147l9 11 11-9" c="#6236df" w={6} /></g>{(['A', 'B', '+'] as const).map((t, i) => <Iso key={i} x={90 + i * 64} y={172 - i * 20 + 10} s={29} d={0.85} hue={t === '+' ? GOLD : i ? CYAN : VIOLET} text={t} />)}</Pic>
const MachineArt = () => <Pic><path d="M212 62L160 88V196L212 222L264 196V88Z" fill={PANE} stroke={EDGE} strokeWidth="1.8" strokeLinejoin="round" /><Iso x={212} y={150} s={42} d={0.44} hue={VIOLET} text="×" /><g data-lift><Iso x={212} y={64} s={42} d={0.44} hue={GOLD} text="+" /></g><path d="M160 88L212 114L264 88M212 114V222" fill="none" stroke={EDGE} strokeWidth="1.8" />{(['3', '4', '5'] as const).map((t, i) => <Iso key={t} x={36 + i * 42} y={116 - i * 21 + 24} s={22} d={0.9} hue={i % 2 ? CYAN : VIOLET} text={t} />)}</Pic>
const BigOArt = () => <Pic><path d="M34 74L266 28V176L34 222Z" fill={PANE} stroke={EDGE} strokeWidth="2" strokeLinejoin="round" />{[0, 1, 2].map((i) => <path key={i} d={`M34 ${111 + i * 37}L266 ${65 + i * 37}`} stroke={EDGE} strokeWidth="1" opacity=".5" />)}<Wire d="M50 208C110 194 150 176 176 58" c="#ee4f8b" w={8} /><Wire d="M50 208L252 100" c="#7c4dff" w={8} /><Wire d="M50 208C80 176 170 156 252 140" c="#12b5d6" w={8} /><g data-lift><circle cx="172" cy="74" r="13" fill="#ffc53d" stroke="#fff" strokeWidth="3" /></g></Pic>
const SqlArt = () => <Pic>{[3, 2, 1, 0].map((r) => <g key={r} data-slide={r === 2 || undefined}><path d={`M${60} ${64 + r * 37}L${204} ${28 + r * 37}L${252} ${44 + r * 37}V${70 + r * 37}L${108} ${106 + r * 37}L${60} ${90 + r * 37}Z`} fill={r === 0 ? VIOLET[1] : r === 2 ? GOLD[1] : 'rgba(255,255,255,.72)'} stroke={EDGE} strokeWidth="1.4" strokeLinejoin="round" /><path d={`M60 ${64 + r * 37}L204 ${28 + r * 37}L252 ${44 + r * 37}L108 ${80 + r * 37}Z`} fill={r === 0 ? VIOLET[0] : r === 2 ? GOLD[0] : '#fff'} opacity=".92" />{[0, 1, 2].map((c) => <path key={c} d={`M${122 + c * 46} ${92 - c * 11.5 + r * 37}l${26 - c * 3} -6.500`} stroke={r === 0 ? '#fff' : r === 2 ? '#6b3d00' : '#7c4dff'} strokeWidth="6" strokeLinecap="round" opacity={r === 0 || r === 2 ? 1 : 0.45} />)}</g>)}</Pic>
const TracerArt = () => <Pic>{([[MINT, 112, 176], [CYAN, 88, 128], [VIOLET, 64, 80], [GOLD, 40, 32]] as const).map(([h, s, y], i) => <g key={i} data-lift={i === 3 || undefined}><Iso x={150} y={y - (i === 3 ? 10 : 0) - s * 0.5 + 28} s={s} d={18 / s} hue={h as Hue} text={undefined} /><text x="150" y={y + 34 - (i === 3 ? 10 : 0)} fontSize="19" fontWeight="800" textAnchor="middle" fill="#fff" stroke="#241358" strokeWidth=".6">{4 - i}</text></g>)}</Pic>
const matrix = (hue: (r: number, c: number) => Hue, tall: (r: number, c: number) => number) => <Pic><Plate cy={140} a={138} k={69} />{[0, 1, 2].map((r) => [0, 1, 2].map((c) => { const h = tall(r, c); return <g key={`${r}${c}`} data-lift={(r === 0 && c === 0) || undefined}><Iso x={150 + (c - r) * 40} y={92 + (c + r) * 20 - h * 30} s={35} d={h} hue={hue(r, c)} /></g> }))}</Pic>
const GaussArt = () => matrix((r, c) => (c < r ? PALE : c === r ? GOLD : VIOLET), (r, c) => (c < r ? 0.12 : 0.95))
const JordanArt = () => matrix((r, c) => (c === r ? GOLD : PALE), (r, c) => (c === r ? 0.72 : 0.12))
const CramerArt = () => <Pic><Wire d="M44 66V206M256 44V184" c="#6236df" w={9} />{[2, 1, 0].map((c) => <g key={c} data-slide={c === 1 || undefined}>{[2, 1, 0].map((r) => <Iso key={r} x={90 + c * 60} y={58 + r * 46 - c * 10} s={24} d={0.8} hue={c === 1 ? GOLD : c ? CYAN : VIOLET} />)}</g>)}</Pic>

export const ART: Record<string, () => JSX.Element> = {
  stack: StackArt, queue: QueueArt, 'circular-queue': RingArt, array: ArrayArt, 'linked-list': LinkedArt, sorting: SortArt, search: SearchArt, hanoi: HanoiArt, 'n-queens': QueensArt, huffman: HuffmanArt,
  'infix-postfix': InfixArt, 'postfix-machine': MachineArt, 'big-o': BigOArt, sql: SqlArt, 'query-order': TracerArt, gaussian: GaussArt, 'gauss-jordan': JordanArt, cramer: CramerArt,
}
