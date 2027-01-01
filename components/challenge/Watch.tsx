'use client'

import { sfx } from '@/lib/sfx'
import { useEffect, useMemo, useRef, useState } from 'react'
import CodePair from '@/components/CodePair'
import { LiquidTabs } from '@/components/ui/Liquid'
import Rich from '@/components/ui/Rich'
import lab from '@/components/interactive/ds/Lab.module.css'
import { useT, type L } from '@/lib/lang'
import { SIMS } from './index'
import type { Sim } from './engine'
import { PLANS } from './plans'
import { Sizes } from './Challenge'
import css from './Challenge.module.css'
import w from './Watch.module.css'

// "Watch and learn" for the tools made from a Sim: it plays the right moves by itself, says
// why, and lights the line of the plan it is using. The real program is underneath.

const b = (en: string, bn: string): L => ({ en, bn })
type Frame = { s: unknown; why?: L; say?: L; glow: string[]; line?: number }
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- every world has its own kind of state
function film(sim: Sim<any>, size?: number): Frame[] {
  const out: Frame[] = []
  let s = sim.start(size), why: L | undefined
  for (let i = 0; i < 300; i++) {
    const n = sim.next(s)
    out.push(n ? { s, why, say: n.say, glow: n.glow ?? [n.move], line: n.line } : { s, why: sim.result?.(s) ?? why, glow: [] })
    if (!n) break
    why = n.why; s = sim.apply(s, n.move)
  }
  return out
}
type Programs = Record<string, { c: string; python: string; out: { c: string; python: string } }>

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- every world has its own kind of state
function Film({ sim, bare }: { sim: Sim<any>; bare: boolean }) {
  const t = useT(), plan = PLANS[sim.id]
  const [size, setSize] = useState(sim.sizes?.def)
  const [frames, setFrames] = useState(() => film(sim, sim.sizes?.def))
  const fresh = (n = size) => { setFrames(film(sim, n)); setAt(0); setPlay(false) }
  const [at, setAt] = useState(0)
  const [play, setPlay] = useState(false)
  const to = (k: number) => { setAt(k); sfx(k >= last ? 'end' : 'drop', k % 10) }
  const [code, setCode] = useState<Programs | null>(null)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!bare) void import('./programs.json').then((m) => setCode(m.default as Programs)) }, [bare])
  const last = frames.length - 1, f = frames[at]
  useEffect(() => {
    if (!play) return
    const id = setTimeout(() => { if (at >= last) setPlay(false); else { setAt(at + 1); sfx(at + 1 >= last ? 'end' : 'drop', (at + 1) % 10) } }, at >= last ? 0 : 2300)
    return () => clearTimeout(id)
  }, [play, at, last])
  useEffect(() => {
    const el = box.current; if (!el) return
    el.querySelectorAll('[data-glow]').forEach((n) => n.removeAttribute('data-glow'))
    for (const g of f?.glow ?? []) [...el.querySelectorAll<HTMLElement>('[data-press],[data-name],[data-from],[data-to]')].filter((n) => [n.dataset.press, n.dataset.name, n.dataset.from, n.dataset.to].includes(g)).forEach((n) => n.setAttribute('data-glow', ''))
  }, [f])

  return (
    <div className={css.play}>
      {!bare && <p className={css.goal} style={{ minHeight: 0 }}><Rich>{t(plan.idea)}</Rich></p>}
      {sim.sizes && <Sizes sim={sim} value={size ?? 0} onChange={(n) => { setSize(n); fresh(n) }} />}
      <div className={css.talk} role="status">{f && <>{f.why && <p>{t(f.why)}</p>}{f.say && <p><strong>{t(b('Now:', 'এবার:'))}</strong> {t(f.say)}</p>}</>}<span className={css.count}>{t(b('Step {n} of {m}', '{m}টার মধ্যে ধাপ {n}'), { n: at, m: Math.max(0, last) })}</span></div>
      <div className={w.split}>
        <div className={css.stage}><div ref={box} className={css.board} inert>{f && <sim.View s={f.s} guide />}</div></div>
        <div className={w.side}>
          <h3>{t(b('The plan', 'নিয়ম'))}</h3>
          <ol>{plan.plan.map((x, i) => <li key={i} data-now={f?.line === i || undefined}><Rich>{t(x)}</Rich></li>)}</ol>
          <p><Rich>{t(plan.cost)}</Rich></p>
        </div>
      </div>
      <div className={w.dock}>
        <button type="button" className={lab.glassBtn} disabled={at === 0} onClick={() => { setPlay(false); to(at - 1) }}>{t(b('Back', 'পেছনে'))}</button>
        <button type="button" className={lab.primary} onClick={() => { if (at >= last) setAt(0); setPlay(!play) }}>{t(play ? b('Pause', 'থামো') : at >= last ? b('Play again', 'আবার চালাও') : b('Play', 'চালাও'))}</button>
        <button type="button" className={lab.glassBtn} disabled={at >= last} onClick={() => { setPlay(false); to(at + 1) }}>{t(b('Next', 'সামনে'))}</button>
        <button type="button" className={lab.glassBtn} onClick={() => fresh()}>{t(b('New example', 'নতুন উদাহরণ'))}</button>
      </div>
      {!bare && code?.[sim.id] && <section className={w.code}><h3>{t(b('The program', 'প্রোগ্রাম'))}</h3><CodePair key={sim.id} {...code[sim.id]} /></section>}
    </div>
  )
}

export default function Watch({ tool, only, bare = false }: { tool: string; /** show just these games */ only?: string[]; /** inside a lesson: no idea text, no code */ bare?: boolean }) {
  const t = useT()
  const sims = useMemo(() => SIMS[tool].filter((x) => !only || only.includes(x.id)), [tool, only])
  const [k, setK] = useState(0)
  return (
    <div className={css.lab}>
      {sims.length > 1 && <div className={css.which}><LiquidTabs label={t(b('Algorithm', 'কোনটা'))} active={k}>{sims.map((x, i) => <button key={x.id} type="button" data-tab aria-pressed={i === k} onClick={() => setK(i)}>{t(x.name)}</button>)}</LiquidTabs></div>}
      <Film key={sims[k].id} sim={sims[k]} bare={bare} />
    </div>
  )
}
