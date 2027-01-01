'use client'

import type { ReactNode } from 'react'
import css from './Web.module.css'

// Balls and lines on a 640 x 400 sheet: trees, heaps and graphs are drawn with this.
export type Tone = 'gold' | 'done' | 'dim' | 'ghost' | 'pink' | 'mint'
export type Dot = { id: string; x: number; y: number; label: ReactNode; tag?: string; under?: string; tone?: Tone; press?: string; name?: string }
export type Wire = { a: string; b: string; tone?: 'lit' | 'dim' | 'bad'; text?: string; press?: string; arrow?: boolean }

export function Web({ dots, wires, h = 400, small }: { dots: Dot[]; wires: Wire[]; h?: number; small?: boolean }) {
  const at = new Map(dots.map((d) => [d.id, d]))
  const pos = (x: number, y: number) => ({ left: `${x / 6.4}%`, top: `${(y / h) * 100}%` })
  return (
    <div className={css.web} style={{ aspectRatio: `640 / ${h}` }} data-small={small || undefined}>
      <svg viewBox={`0 0 640 ${h}`} aria-hidden="true">
        {wires.map((w) => { const p = at.get(w.a), q = at.get(w.b); if (!p || !q) return null
          const L = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / L, uy = (q.y - p.y) / L, x = q.x - ux * 35, y = q.y - uy * 35
          return <g key={`${w.a}-${w.b}`} data-tone={w.tone}><path d={`M${p.x} ${p.y}L${w.arrow ? x - ux * 9 : q.x} ${w.arrow ? y - uy * 9 : q.y}`} />{w.arrow && <polygon points={`${x},${y} ${x - ux * 17 - uy * 9},${y - uy * 17 + ux * 9} ${x - ux * 17 + uy * 9},${y - uy * 17 - ux * 9}`} />}</g> })}
      </svg>
      {wires.map((w) => { const p = at.get(w.a), q = at.get(w.b); if (!w.text || !p || !q) return null; const st = pos((p.x + q.x) / 2, (p.y + q.y) / 2)
        return w.press ? <button key={`t${w.a}-${w.b}`} type="button" className={css.weight} style={st} data-press={w.press} data-tone={w.tone} aria-label={`${w.a}-${w.b}: ${w.text}`}>{w.text}</button> : <span key={`t${w.a}-${w.b}`} className={css.weight} style={st} data-tone={w.tone}>{w.text}</span> })}
      {dots.map((d) => { const inner = <>{d.label}{d.tag !== undefined && <i>{d.tag}</i>}{d.under !== undefined && <u>{d.under}</u>}</>
        return d.press ? <button key={d.id} type="button" className={css.dot} style={pos(d.x, d.y)} data-tone={d.tone} data-press={d.press}>{inner}</button> : <span key={d.id} className={css.dot} style={pos(d.x, d.y)} data-tone={d.tone} data-name={d.name}>{inner}</span> })}
    </div>
  )
}
/** a row of small boxes: a queue, a stack, an array, the answer so far */
export function Strip({ label, items, mark, index }: { label: ReactNode; items: (string | number)[]; mark?: number[]; index?: boolean }) {
  return <div className={css.strip}><span>{label}</span><div>{items.length ? items.map((x, i) => <b key={i} data-on={mark?.includes(i) || undefined}>{x}{index && <i>{i}</i>}</b>) : <b data-none>–</b>}</div></div>
}
