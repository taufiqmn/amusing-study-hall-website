import type { ReactNode } from 'react'

// Small drawings of what each tool does. v = violet, c = cyan, g = gold, l = plain line.
const v = 'var(--accent)', c = 'var(--accent-2)', g = '#f5a524', l = 'color-mix(in srgb, var(--foreground) 45%, transparent)'
const dot = (x: number, y: number, r: number, f: string) => <circle cx={x} cy={y} r={r} fill={f} />
const bar = (x: number, y: number, w: number, h: number, f: string, r = 3) => <rect x={x} y={y} width={w} height={h} rx={r} fill={f} />
const ln = (d: string, s = l) => <path d={d} fill="none" stroke={s} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

const ART: Record<string, ReactNode> = {
  array: <>{[4, 15, 26, 37].map((x, i) => <g key={x}>{bar(x, 17, 9, 14, i === 2 ? g : v)}</g>)}{ln('M30.5 38v-3')}</>,
  'linked-list': <>{ln('M14 24h8M30 24h8')}{dot(9, 24, 6, v)}{dot(26, 24, 6, c)}{dot(42, 24, 4, g)}</>,
  sorting: <>{[10, 17, 24, 33].map((h, i) => <g key={h}>{bar(6 + i * 10, 41 - h, 7, h, [v, c, v, g][i])}</g>)}</>,
  search: <>{bar(4, 12, 40, 7, l, 3.5)}{bar(18, 12, 12, 7, g, 3.5)}{ln('M24 24v5')}{bar(14, 32, 20, 7, v, 3.5)}</>,
  hanoi: <>{ln('M24 8v30M6 40h36')}{bar(17, 17, 14, 6, g)}{bar(13, 25, 22, 6, c)}{bar(9, 33, 30, 6, v)}</>,
  'infix-postfix': <>{dot(8, 15, 5, v)}{ln('M17 15h6M20 12v6', g)}{dot(32, 15, 5, c)}{ln('M24 22v5')}{dot(8, 35, 5, v)}{dot(21, 35, 5, c)}{ln('M31 35h6M34 32v6', g)}</>,
  'postfix-machine': <>{ln('M12 10v30h24V10')}{bar(16, 31, 16, 6, v)}{bar(16, 23, 16, 6, c)}{bar(16, 9, 16, 6, g)}</>,
  'big-o': <>{ln('M7 7v34h34')}{ln('M10 38c14-2 20-8 24-28', v)}{ln('M10 38l28-12', c)}{ln('M10 36c8-5 18-6 28-6', g)}</>,
  sql: <>{bar(5, 8, 38, 9, v)}{bar(5, 20, 17, 8, l)}{bar(26, 20, 17, 8, l)}{bar(5, 31, 17, 8, l)}{bar(26, 31, 17, 8, g)}</>,
  'query-order': <>{bar(5, 9, 38, 7, l)}{bar(9, 20, 30, 7, v)}{bar(15, 31, 18, 7, g)}</>,
  gaussian: <>{ln('M9 7H6v34h3M39 7h3v34h-3')}{[0, 1, 2].map((r) => [0, 1, 2].map((k) => <g key={`${r}${k}`}>{dot(14 + k * 10, 14 + r * 10, 3.2, k >= r ? v : l)}</g>))}</>,
  'gauss-jordan': <>{ln('M9 7H6v34h3M39 7h3v34h-3')}{[0, 1, 2].map((r) => [0, 1, 2].map((k) => <g key={`${r}${k}`}>{dot(14 + k * 10, 14 + r * 10, 3.2, k === r ? g : l)}</g>))}</>,
  cramer: <>{ln('M7 7v34M41 7v34')}{[0, 1, 2].map((r) => [0, 1, 2].map((k) => <g key={`${r}${k}`}>{dot(14 + k * 10, 14 + r * 10, 3.2, k === 1 ? c : l)}</g>))}</>,
}

export default function ToolGlyph({ slug }: { slug: string }) {
  return <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">{ART[slug]}</svg>
}

/** Isometric glass block used by the two big cards */
function Iso({ x, y, s, hue, d = 0.62 }: { x: number; y: number; s: number; hue: [string, string, string]; d?: number }) {
  const w = s, h = s * 0.5, t = s * d
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round" stroke="rgba(255,255,255,.7)" strokeWidth="1">
      <path d={`M0 0L${w} ${h}V${h + t}L0 ${2 * h + t}L${-w} ${h + t}V${h}Z`} fill={hue[1]} />
      <path d={`M0 ${2 * h}L${w} ${h}V${h + t}L0 ${2 * h + t}Z`} fill={hue[2]} />
      <path d={`M0 0L${w} ${h}L0 ${2 * h}L${-w} ${h}Z`} fill={hue[0]} />
    </g>
  )
}
const VIOLET: [string, string, string] = ['#a98bff', '#7c4dff', '#6236df']
const CYAN: [string, string, string] = ['#6fe0f5', '#12b5d6', '#0b93b0']
const GOLD: [string, string, string] = ['#ffd98a', '#f7ab2c', '#dd8c0c']
const PANE = 'rgba(255,255,255,.22)', EDGE = 'color-mix(in srgb, var(--accent) 55%, white)'

export function StackArt() {
  return (
    <svg viewBox="0 0 260 250" aria-hidden="true">
      <path d="M130 58L58 94V196L130 232L202 196V94Z" fill={PANE} />
      <path d="M130 58L58 94V196M130 58L202 94V196" fill="none" stroke={EDGE} strokeWidth="1.6" opacity=".6" />
      <Iso x={130} y={152} s={62} hue={VIOLET} d={0.42} />
      <Iso x={130} y={120} s={62} hue={CYAN} d={0.42} />
      <g data-lift><Iso x={130} y={34} s={62} hue={GOLD} d={0.42} /></g>
      <path d="M58 94L130 130L202 94M130 130V232M58 94V196L130 232L202 196V94" fill="rgba(255,255,255,.12)" stroke={EDGE} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function QueueArt() {
  const at = (i: number) => ({ x: 78 + i * 46, y: 142 - i * 23 })
  return (
    <svg viewBox="0 0 300 250" aria-hidden="true">
      <path d="M26 142L188 61L262 98V146L100 227L26 190Z" fill={PANE} stroke={EDGE} strokeWidth="1.4" strokeLinejoin="round" />
      <Iso {...at(3)} x={at(3).x - 16} y={at(3).y + 6} s={33} hue={VIOLET} />
      <Iso {...at(2)} x={at(2).x - 8} y={at(2).y + 6} s={33} hue={CYAN} />
      <Iso {...at(1)} y={at(1).y + 6} s={33} hue={VIOLET} />
      <g data-slide><Iso {...at(0)} x={at(0).x + 8} y={at(0).y + 6} s={33} hue={GOLD} /></g>
      <path d="M100 179L262 98M100 179V227M26 142L100 179" fill="none" stroke={EDGE} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
