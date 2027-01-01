import type { CSSProperties, ReactNode } from 'react'
import { QueenShape } from '@/components/challenge/queens'
import css from './Tour.module.css'

// Building blocks for the picture guide. Every picture is 640 x 280.
// Go = comes in from (x, y) away, Away = leaves, Pop = appears late, Ar draw = the arrow grows.

export const V = '#7a49e8', B = '#3f5fe0', T = '#0b83a1', G = '#0f8660', O = '#c97700', P = '#cf3672', R = '#e5264f'
type XY = { x: number; y: number }
type Kids = { children: ReactNode }
const at = (x = 0, y = 0, t = 0) => ({ '--x': `${x}px`, '--y': `${y}px`, animationDelay: `${t}s` }) as CSSProperties

export const Go = ({ x = 0, y = 0, t = 0, children }: Partial<XY> & { t?: number } & Kids) => <g className={css.go} style={at(x, y, t)}>{children}</g>
export const Away = ({ x = 0, y = 0, t = 0, children }: Partial<XY> & { t?: number } & Kids) => <g className={css.away} style={at(x, y, t)}>{children}</g>
export const Pop = ({ t = 0, children }: { t?: number } & Kids) => <g className={css.pop} style={at(0, 0, t)}>{children}</g>

export const Bx = ({ x, y, t, c = V, w = 62, h = 62, s = 23 }: XY & { t?: ReactNode; c?: string; w?: number; h?: number; s?: number }) => (
  <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(16, h / 3)} fill={c} /><rect x={x - w / 2 + 7} y={y - h / 2 + 5} width={w - 14} height={h * 0.2} rx={h * 0.1} fill="#fff" opacity="0.38" /><text x={x} y={y + s * 0.38} fontSize={s} fill="#fff" fontWeight="750" textAnchor="middle">{t}</text></g>)
export const Bl = ({ x, y, t, c = V, r = 27, s = 20 }: XY & { t?: ReactNode; c?: string; r?: number; s?: number }) => (
  <g><circle cx={x} cy={y} r={r} fill={c} /><ellipse cx={x} cy={y - r * 0.5} rx={r * 0.55} ry={r * 0.22} fill="#fff" opacity="0.4" /><text x={x} y={y + s * 0.36} fontSize={s} fill="#fff" fontWeight="750" textAnchor="middle">{t}</text></g>)
export const Tt = ({ x, y, t, s = 20, c = 'var(--ink)', a = 'middle' }: XY & { t: ReactNode; s?: number; c?: string; a?: 'start' | 'middle' | 'end' }) => <text x={x} y={y} fontSize={s} fill={c} fontWeight="700" textAnchor={a} style={{ whiteSpace: 'pre' }}>{t}</text>
/** a code word on a dark plate */
export const Co = ({ x, y, t, w }: XY & { t: string; w?: number }) => { const W = w ?? t.length * 11.6 + 34; return <g><rect x={x - W / 2} y={y - 23} width={W} height="46" rx="14" fill="#1b1236" /><text x={x} y={y + 7} fontSize="19" fill="#fff" fontWeight="600" textAnchor="middle" className={css.code}>{t}</text></g> }
export const Ar = ({ a, b, c = O, bend = 0, dash, draw, t = 0, w = 6 }: { a: [number, number]; b: [number, number]; c?: string; bend?: number; dash?: boolean; draw?: boolean; t?: number; w?: number }) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [mx - ((b[1] - a[1]) / L) * bend * 2, my + ((b[0] - a[0]) / L) * bend * 2]
  const A = Math.atan2(b[1] - q[1], b[0] - q[0]), h = w * 2.7, e = [b[0] - Math.cos(A) * h * 0.8, b[1] - Math.sin(A) * h * 0.8], p = (d: number) => `${b[0] - Math.cos(A + d) * h * 1.25},${b[1] - Math.sin(A + d) * h * 1.25}`
  return <g><path d={`M${a[0]} ${a[1]}Q${q[0]} ${q[1]} ${e[0]} ${e[1]}`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={draw ? 1 : undefined} strokeDasharray={draw ? 1 : dash ? '3 13' : undefined} className={draw ? css.draw : undefined} style={at(0, 0, t)} /><polygon points={`${b[0]},${b[1]} ${p(0.5)} ${p(-0.5)}`} fill={c} className={draw ? css.tip : undefined} style={at(0, 0, t)} /></g> }
export const Ok = ({ x, y, r = 22 }: XY & { r?: number }) => <g><circle cx={x} cy={y} r={r} fill="#0f8660" /><path d={`M${x - r * 0.45} ${y + r * 0.02}l${r * 0.32} ${r * 0.36}l${r * 0.6} ${-r * 0.7}`} fill="none" stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" /></g>
export const No = ({ x, y, r = 22 }: XY & { r?: number }) => <g><circle cx={x} cy={y} r={r} fill={R} /><path d={`M${x - r * 0.36} ${y - r * 0.36}l${r * 0.72} ${r * 0.72}M${x + r * 0.36} ${y - r * 0.36}l${-r * 0.72} ${r * 0.72}`} stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" /></g>
/** an empty place with its number */
export const Sl = ({ x, y, i, w = 70 }: XY & { i?: ReactNode; w?: number }) => <g><rect x={x - w / 2} y={y - w / 2} width={w} height={w} rx="17" className={css.slot} />{i !== undefined && <Tt x={x} y={y + w / 2 + 25} t={i} s={18} />}</g>
/** a row of places; null = empty */
export const Row = ({ v, x = 320, y = 140, c, w = 76, index = true }: { v: (ReactNode | null)[]; x?: number; y?: number; c?: string | ((i: number) => string); w?: number; index?: boolean }) => <g>{v.map((t, i) => { const X = x + (i - (v.length - 1) / 2) * w; return <g key={i}><Sl x={X} y={y} i={index ? i : undefined} w={w - 6} />{t !== null && <Bx x={X} y={y} t={t} w={w - 16} h={w - 16} c={typeof c === 'function' ? c(i) : c} />}</g> })}</g>
/** the glass box of a stack */
export const Jar = ({ x, y = 248, h = 190, w = 104 }: { x: number; y?: number; h?: number; w?: number }) => <path d={`M${x - w / 2} ${y - h}V${y - 14}q0 14 14 14h${w - 28}q14 0 14 -14V${y - h}`} className={css.jar} />
export const Eye = ({ x, y }: XY) => <g><path d={`M${x - 34} ${y}q34 -38 68 0q-34 38 -68 0z`} fill="#fff" stroke="var(--ink)" strokeWidth="4" /><circle cx={x} cy={y} r="11" fill={B} /></g>
/** list node: number and arrow part */
export const Nd = ({ x, y, t, c = V }: XY & { t: ReactNode; c?: string }) => <g><rect x={x - 50} y={y - 32} width="100" height="64" rx="18" className={css.node} /><Bx x={x - 18} y={y} t={t} c={c} w={52} h={52} s={20} /><circle cx={x + 30} cy={y} r="9" fill={O} stroke="#fff" strokeWidth="4" /></g>
export const Tag = ({ x, y, t, c = G }: XY & { t: string; c?: string }) => { const W = t.length * 10.5 + 26; return <g><rect x={x - W / 2} y={y - 17} width={W} height="34" rx="17" fill={c} /><text x={x} y={y + 6} fontSize="17" fontWeight="700" fill="#fff" textAnchor="middle">{t}</text></g> }

/** a chess board; `ray` = the square whose lines are shown */
export const Bd = ({ n = 4, x = 200, y = 20, s = 240, q = [], ray, ways = 'all', children }: { n?: number; x?: number; y?: number; s?: number; q?: [number, number][]; ray?: [number, number]; ways?: 'straight' | 'slant' | 'all'; children?: ReactNode }) => {
  const k = s / n, mid = (r: number, c: number): [number, number] => [x + (c + 0.5) * k, y + (r + 0.5) * k]
  const dirs = ([[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const).filter((_, i) => ways === 'all' || (ways === 'straight') === i < 4)
  return <g><rect x={x - 6} y={y - 6} width={s + 12} height={s + 12} rx="16" fill="#8b6be8" />{Array.from({ length: n * n }, (_, i) => <rect key={i} x={x + (i % n) * k} y={y + Math.floor(i / n) * k} width={k + 0.5} height={k + 0.5} fill={(i % n + Math.floor(i / n)) % 2 ? '#b9a5f7' : '#fbf9ff'} />)}
    {ray && dirs.map(([dr, dc], i) => { let r = ray[0], c = ray[1]; while (r + dr >= 0 && r + dr < n && c + dc >= 0 && c + dc < n) { r += dr; c += dc } return r === ray[0] && c === ray[1] ? null : <Ar key={i} a={mid(...ray)} b={mid(r, c)} c={R} w={5} draw /> })}
    {q.map(([r, c]) => <Qn key={`${r},${c}`} x={mid(r, c)[0]} y={mid(r, c)[1]} s={k * 0.8} />)}{children}</g> }
export const Qn = ({ x, y, s = 48 }: XY & { s?: number }) => <g transform={`translate(${x - s / 2} ${y - s / 2 - s * 0.03}) scale(${s / 48})`}><QueenShape /></g>

const DISK = [P, O, G, T]
export const Dk = ({ x, y, d }: XY & { d: number }) => <Bx x={x} y={y} w={46 + d * 30} h={34} t={d} s={18} c={DISK[d - 1]} />
export const Pegs = ({ d }: { d: number[][] }) => <g>{d.map((p, i) => { const x = 120 + i * 200; return <g key={i}><rect x={x - 5} y="70" width="10" height="160" rx="5" fill="#8b6be8" /><rect x={x - 84} y="226" width="168" height="12" rx="6" fill="#8b6be8" /><Tt x={x} y={266} t={'ABC'[i]} />{p.map((k, j) => <Dk key={k} x={x} y={208 - j * 38} d={k} />)}</g> })}</g>
/** tree or graph: balls joined by lines */
export const Net = ({ p, e, c = {}, w = {} }: { p: [number, number, ReactNode][]; e: [number, number][]; c?: Record<number, string>; w?: Record<number, ReactNode> }) => <g>{e.map(([a, z], i) => <g key={i}><path d={`M${p[a][0]} ${p[a][1]}L${p[z][0]} ${p[z][1]}`} stroke="color-mix(in srgb, var(--ink) 38%, transparent)" strokeWidth="5" />{w[i] !== undefined && <g><circle cx={(p[a][0] + p[z][0]) / 2} cy={(p[a][1] + p[z][1]) / 2} r="16" fill="#fff" stroke={O} strokeWidth="3" /><text x={(p[a][0] + p[z][0]) / 2} y={(p[a][1] + p[z][1]) / 2 + 6} fontSize="17" fontWeight="750" fill="#432700" textAnchor="middle">{w[i]}</text></g>}</g>)}{p.map(([x, y, t], i) => <Bl key={i} x={x} y={y} t={t} c={c[i]} />)}</g>
/** a table; m = marked boxes "row,column" */
export const Tb = ({ v, x = 320, y = 40, w = 62, h = 44, m = {} }: { v: ReactNode[][]; x?: number; y?: number; w?: number; h?: number; m?: Record<string, string> }) => <g>{v.map((r, i) => r.map((t, j) => { const X = x + (j - r.length / 2) * w, c = m[`${i},${j}`]; return <g key={`${i},${j}`}><rect x={X + 2} y={y + i * h + 2} width={w - 4} height={h - 4} rx="10" className={css.slot} style={c ? { fill: c, stroke: c } : undefined} /><text x={X + w / 2} y={y + i * h + h / 2 + 7} fontSize="19" fontWeight="700" textAnchor="middle" fill={c ? '#fff' : 'var(--ink)'}>{t}</text></g> }))}</g>
