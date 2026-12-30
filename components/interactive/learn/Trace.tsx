'use client'

import { useEffect, useRef, useState } from 'react'
import { paint } from '../ds/highlight'
import s from './learn.module.css'

// Plays back a REAL run of a program. The steps were recorded with a debugger, so the
// values are exactly what the computer had, not a drawing of it.
//   l = line that ran   f = open functions and their variables after it   o = everything printed so far

export type Step = { l: number; f: [string, Record<string, string>][]; o: string }

/** "[7, 12, 3]" becomes little boxes, anything else one value */
function cells(v: string): string[] | null {
  if (!/^\[.*\]$/.test(v) || v === '[]') return null
  const out: string[] = []
  let depth = 0, quote = '', cur = ''
  for (const ch of v.slice(1, -1)) {
    if (quote) { if (ch === quote) quote = '' } else if (ch === "'" || ch === '"') quote = ch
    else if ('[({'.includes(ch)) depth++
    else if ('])}'.includes(ch)) depth--
    if (ch === ',' && !depth && !quote) { out.push(cur.trim()); cur = '' } else cur += ch
  }
  out.push(cur.trim())
  return out.length <= 12 ? out : null
}

function Value({ v }: { v: string }) {
  const c = cells(v)
  if (c) return <span className={s.cells}>{c.map((x, i) => <i key={`${i}:${x}`}>{x}</i>)}</span>
  return <b key={v} className={s.value}>{v}</b>
}

export default function Trace({ code, steps }: { lang?: string; code: string; steps: Step[] }) {
  const [at, setAt] = useState(-1) // -1: nothing has run yet
  const [playing, setPlaying] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const lines = code.split('\n')
  const now = at >= 0 ? steps[at] : null
  const next = steps[at + 1]
  const end = at === steps.length - 1

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => { if (at + 1 >= steps.length) setPlaying(false); else setAt(at + 1) }, at < 0 ? 250 : 1050)
    return () => clearTimeout(t)
  }, [playing, at, steps.length])

  useEffect(() => {
    const row = box.current?.querySelector<HTMLElement>('[data-on]')
    if (row && box.current) box.current.scrollTo({ top: row.offsetTop - box.current.clientHeight / 2, behavior: 'smooth' })
  }, [at])

  const go = (n: number) => { setPlaying(false); setAt(Math.max(-1, Math.min(steps.length - 1, n))) }

  return (
    <div className={s.trace}>
      <div className={s.traceSplit}>
        <div ref={box} className={s.codeBox}>
          {lines.map((t, i) => (
            <div key={i} data-on={now?.l === i + 1 || undefined} className={`${s.line} ${now?.l === i + 1 ? s.lineOn : ''} ${next?.l === i + 1 && !end ? s.lineNext : ''}`}>
              <span className={s.no}>{i + 1}</span><span>{paint(t) || ' '}</span>
            </div>
          ))}
        </div>
        <div className={s.side}>
          <div className={s.frames}>
            {!now && <p className={s.idle}>Press Play. The lit line has just run, and its variables appear here.</p>}
            {now?.f.map(([name, vars], i) => (
              <div key={`${i}${name}`} className={`${s.frame} ${i === now.f.length - 1 ? s.frameTop : ''}`}>
                <span className={s.frameName}>{name}{now.f.length > 1 && i < now.f.length - 1 ? ' is waiting' : ''}</span>
                {Object.entries(vars).map(([k, v]) => <span key={k} className={s.jar}><em>{k}</em><Value v={v} /></span>)}
                {!Object.keys(vars).length && <span className={s.none}>no variables</span>}
              </div>
            ))}
          </div>
          <div className={s.out} aria-label="Output"><span>Output</span><pre>{now?.o || ' '}</pre></div>
        </div>
      </div>
      <div className={s.play}>
        <button type="button" className={s.main} onClick={() => { if (end) setAt(-1); setPlaying(end || !playing) }}>{playing ? 'Pause' : end ? 'Play again' : 'Play'}</button>
        <button type="button" className={s.btn} onClick={() => go(at - 1)} disabled={at < 0}>Back</button>
        <button type="button" className={s.btn} onClick={() => go(at + 1)} disabled={end}>Next line</button>
        <input type="range" min={-1} max={steps.length - 1} value={at} onChange={(e) => go(+e.target.value)} aria-label="Step" style={{ ['--p' as string]: `${((at + 1) / steps.length) * 100}%` }} />
        <span className={s.count}>{at + 1} of {steps.length}</span>
      </div>
    </div>
  )
}
