'use client'

import { sfx } from '@/lib/sfx'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { LiquidTabs } from '@/components/ui/Liquid'
import Party from '@/components/ui/Party'
import { useT, type L } from '@/lib/lang'
import { finishStep, useSteps } from '@/lib/progress'
import { isOk, missing, percent, type Entry, type Move, type Sim } from './engine'
import css from './Challenge.module.css'

// Plays a world from engine.ts. With the guide on, it says what to do and stops wrong moves.
// With the guide off, every move counts and only the report at the end tells what was wrong.
// Mouse and finger: drag. Keyboard, or people who don't like dragging: press a piece, then press its goal.

const b = (en: string, bn: string): L => ({ en, bn })
const at = (el: Element | null, name: string) => el?.closest<HTMLElement>(`[data-${name}]`) ?? null
/** 4  8  16: the size of the game */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- every world has its own kind of state
export function Sizes({ sim, value, onChange }: { sim: Sim<any>; value: number; onChange: (n: number) => void }) {
  const t = useT(), z = sim.sizes
  if (!z) return null
  return <div className={css.sizes} role="group" aria-label={t(z.label)}><span>{t(z.label)}</span><div>{z.all.map((n, i) => <button key={n} type="button" aria-pressed={n === value} onClick={() => onChange(n)}>{z.names ? t(z.names[i]) : t('{n}', { n })}</button>)}</div></div>
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** pieces glide to their new place when the board changes */
function Board({ children, onMove, glow, live, shake }: { children: ReactNode; onMove: (m: Move) => void; glow: string[]; live: boolean; shake: number }) {
  const box = useRef<HTMLDivElement>(null)
  const old = useRef(new Map<string, DOMRect>())
  const drag = useRef<{ from: string; el: HTMLElement; x: number; y: number; moved: boolean; line: boolean } | null>(null)
  const skip = useRef(false)
  const [held, setHeld] = useState<string | null>(null)
  const [line, setLine] = useState<[number, number, number, number] | null>(null)

  useLayoutEffect(() => {
    const el = box.current!, now = new Map<string, DOMRect>(), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.querySelectorAll<HTMLElement>('[data-key]').forEach((n) => {
      const k = n.dataset.key!, r = n.getBoundingClientRect(), o = old.current.get(k)
      now.set(k, r)
      if (calm || !r.width) return
      if (!o) n.animate([{ transform: 'scale(0.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(0.3, 1.7, 0.5, 1)' })
      else if (Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 2) n.animate([{ transform: `translate(${o.left - r.left}px, ${o.top - r.top}px)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 420, easing: 'cubic-bezier(0.25, 1.35, 0.5, 1)' })
    })
    old.current = now
  }, [children])
  useEffect(() => { if (shake) box.current?.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 360 }) }, [shake])
  useEffect(() => {
    const el = box.current!
    el.querySelectorAll('[data-glow]').forEach((n) => n.removeAttribute('data-glow'))
    for (const g of glow) for (const a of ['from', 'to', 'press', 'name']) { const q = [...el.querySelectorAll<HTMLElement>(`[data-${a}]`)].find((n) => n.dataset[a] === g || (a === 'to' && n.dataset.to === `s${g}`)); if (q) { q.setAttribute('data-glow', ''); if (a !== 'name') break } }
    el.querySelectorAll('[data-held]').forEach((n) => n.removeAttribute('data-held'))
    if (held !== null) [...el.querySelectorAll<HTMLElement>('[data-from]')].find((n) => n.dataset.from === held)?.setAttribute('data-held', '')
  })

  const under = (x: number, y: number, me: HTMLElement) => { const hit = document.elementsFromPoint(x, y).find((n) => !me.contains(n) && box.current!.contains(n) && at(n, 'to') && !me.contains(at(n, 'to'))); return hit ? at(hit, 'to') : null }
  const down = (e: PointerEvent) => {
    const el = at(e.target as Element, 'from')
    if (!live || !el || e.button) return
    drag.current = { from: el.dataset.from!, el, x: e.clientX, y: e.clientY, moved: false, line: 'line' in el.dataset }
    box.current!.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < 6) return
    d.moved = true; setHeld(null); sfx('pick')
    if (d.line) { const r = box.current!.getBoundingClientRect(), p = d.el.getBoundingClientRect(); setLine([p.left + p.width / 2 - r.left, p.top + p.height / 2 - r.top, e.clientX - r.left, e.clientY - r.top]) }
    else { d.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08) rotate(${Math.max(-8, Math.min(8, dx / 14))}deg)`; d.el.style.zIndex = '20'; d.el.style.transition = 'none' }
    box.current!.querySelectorAll('[data-over]').forEach((n) => n.removeAttribute('data-over'))
    under(e.clientX, e.clientY, d.el)?.setAttribute('data-over', '')
  }
  const up = (e: PointerEvent) => {
    const d = drag.current; drag.current = null
    if (!d) return
    box.current!.querySelectorAll('[data-over]').forEach((n) => n.removeAttribute('data-over'))
    setLine(null)
    // a press without moving arrives here because the board holds the pointer
    if (!d.moved) { skip.current = true; setTimeout(() => { skip.current = false }, 0); tap(document.elementFromPoint(e.clientX, e.clientY)); return }
    skip.current = true; setTimeout(() => { skip.current = false }, 0)
    const goal = e.type === 'pointerup' ? under(e.clientX, e.clientY, d.el) : null, from = d.el.getBoundingClientRect()
    d.el.style.transform = d.el.style.zIndex = d.el.style.transition = ''
    if (d.el.dataset.key) old.current.set(d.el.dataset.key, from)
    if (goal && goal.dataset.to !== d.from) onMove(`${d.from}>${goal.dataset.to}`)
    else if (!d.line) { const r = d.el.getBoundingClientRect(); d.el.animate([{ transform: `translate(${from.left - r.left}px, ${from.top - r.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }) }
  }
  const tap = (t: Element | null) => {
    if (!live || !t) return
    const p = at(t, 'press'), f = at(t, 'from'), to = at(t, 'to')
    if (held !== null && to && to.dataset.to !== held && !(f && f.dataset.from === held)) { setHeld(null); onMove(`${held}>${to.dataset.to}`); return }
    if (p) { onMove(p.dataset.press!); return }
    if (f && f.dataset.from !== held) sfx('pick')
    setHeld(f && f.dataset.from !== held ? f.dataset.from! : null)
  }
  return (
    <div ref={box} className={css.board} data-live={live || undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e: MouseEvent) => { if (!skip.current) tap(e.target as Element) }}
      onKeyDown={(e) => { const el = e.target as HTMLElement; if ((e.key === 'Enter' || e.key === ' ') && el.dataset.to !== undefined && el.tagName !== 'BUTTON') { e.preventDefault(); tap(el) } }}>
      {children}
      {line && <svg className={css.pull} aria-hidden="true"><path d={`M${line[0]} ${line[1]}L${line[2]} ${line[3]}`} /><circle cx={line[2]} cy={line[3]} r="8" /></svg>}
    </div>
  )
}

function Play<S>({ sim, guide, onGuide }: { sim: Sim<S>; guide: boolean; onGuide: (g: boolean) => void }) {
  const t = useT()
  const steps = useSteps()
  const mine = steps[`tools/${sim.id}`]
  const [size, setSize] = useState(sim.sizes?.def ?? 0)
  const [first, setFirst] = useState<S>(() => sim.start(sim.sizes?.def))
  const [s, setS] = useState<S>(first)
  const [log, setLog] = useState<Entry<S>[]>([])
  const [note, setNote] = useState<{ ok: boolean; say: L } | null>(null)
  const [over, setOver] = useState<{ pct: number; left: number; record: boolean } | null>(null)
  const [shake, setShake] = useState(0)
  const [party, setParty] = useState(0)
  const [show, setShow] = useState<{ s: S; say: L; n: number } | null>(null)
  const run = useRef(0)
  const report = useRef<HTMLDivElement>(null)
  const now = sim.next(s), right = log.filter((e) => e.ok && !e.skip).length, skipped = log.filter((e) => e.skip).length, wrong = log.length - right - skipped, limit = Math.max(80, missing(sim, first) * 3)
  useEffect(() => () => { run.current++ }, [])

  const again = useCallback((same?: S, z = size) => { run.current++; const n = same ?? sim.start(z || undefined); setFirst(n); setS(n); setLog([]); setNote(null); setOver(null); setShow(null) }, [sim, size])
  const end = (last: S, all: Entry<S>[], stopped: boolean) => {
    const r = all.filter((e) => e.ok && !e.skip).length, left = stopped ? missing(sim, last) : 0, pct = percent(r, all.length - r, left)
    setOver({ pct, left, record: !guide && pct > (mine?.score ?? -1) })
    finishStep('tools', guide ? `${sim.id}-guide` : sim.id, pct)
    setTimeout(() => sfx(pct >= 80 ? 'win' : 'end'), 260)
    if (pct >= 80) setParty((p) => p + 1)
    setTimeout(() => report.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80)
  }
  const play = (m: Move) => {
    if (over || show) return
    const ok = isOk(sim, s, m), next = sim.next(s)
    if (ok === 'free') { const n = sim.apply(s, m); if (n) { setS(n); setNote(null); sfx('skip') } return }
    const after = sim.apply(s, m), all = [...log, { s, move: m, ok, next }]
    setLog(all)
    if (!ok && (guide || !after)) {
      setShake((x) => x + 1); sfx('wrong')
      setNote({ ok: false, say: guide ? sim.because?.(s, m) ?? next?.why ?? b('Not that one.', 'ওটা নয়।') : b('That can’t be done here.', 'এটা এখানে করা যায় না।') })
      if (all.length > limit) end(s, all, true)
      return
    }
    // without the guide a wrong move sounds like any other: the report tells, not the sound
    let streak = 0; while (all[all.length - 1 - streak]?.ok || (!guide && all[all.length - 1 - streak])) streak++
    sfx(/>n/.test(m) ? 'link' : m.includes('>') || m.startsWith('p') || m.startsWith('open') || m.startsWith('go') ? 'drop' : 'good', (streak - 1) % 10)
    setNote(guide && next ? { ok: true, say: next.why } : null)
    setS(after!)
    if (!sim.next(after!) || all.length > limit) end(after!, all, m === 'done' || all.length > limit ? !ok : false)
  }
  /** the computer makes this one move for you; it gives no points */
  const skip = () => {
    if (over || show || !now) return
    const after = sim.apply(s, now.move); if (!after) return
    const all = [...log, { s, move: now.move, ok: true, next: now, skip: true }]
    setLog(all); setNote({ ok: true, say: now.why }); setS(after); sfx('skip')
    if (!sim.next(after)) end(after, all, false)
  }
  const watch = async () => {
    const me = ++run.current
    let x = first
    setShow({ s: x, say: b('From the beginning.', 'একদম শুরু থেকে।'), n: 0 })
    for (let i = 1; i < 700; i++) {
      await wait(i === 1 ? 900 : i > 40 ? 500 : 1500)
      const n = sim.next(x)
      if (me !== run.current) return
      if (!n) { setShow({ s: x, say: sim.result?.(x) ?? b('Done.', 'শেষ।'), n: i - 1 }); return }
      x = sim.apply(x, n.move) ?? x; sfx('drop', (i - 1) % 10)
      setShow({ s: x, say: n.why, n: i })
    }
  }
  const View = sim.View, buttons = sim.buttons?.(s) ?? [], bad = log.filter((e) => !e.ok)

  return (
    <div className={css.play}>
      <Party go={party} big />
      <div className={css.modes}>
        <LiquidTabs label={t(b('Help', 'সাহায্য'))} active={guide ? 0 : 1}>
          <button type="button" data-tab aria-pressed={guide} onClick={() => { onGuide(true); again() }}>{t(b('Guide on', 'গাইড চালু'))}</button>
          <button type="button" data-tab aria-pressed={!guide} onClick={() => { onGuide(false); again() }}>{t(b('On my own', 'আমি নিজে'))}</button>
        </LiquidTabs>
        <Sizes sim={sim} value={size} onChange={(n) => { setSize(n); again(undefined, n) }} />
        <p>{mine ? t(b('Best {p}%. Rounds finished: {n}', 'সেরা {p}%। শেষ করেছ {n} বার'), { p: mine.score, n: mine.rounds }) : t(b('Not finished on your own yet', 'নিজে নিজে এখনো শেষ করোনি'))}</p>
      </div>
      <p className={css.goal}>{t(sim.goal(show?.s ?? s))}</p>
      <div className={css.stage} data-over={!!over || undefined}>
        <Board onMove={play} glow={guide && !over && !show ? now?.glow ?? [] : []} live={!over && !show} shake={shake}><View s={show?.s ?? s} guide={guide || !!show} still={!!show || !!over} /></Board>
        {!over && buttons.length > 0 && <div className={css.presses}>{buttons.map((x) => <button key={x.move} type="button" data-glow={(guide && now?.glow?.includes(x.move)) || undefined} data-red={x.move === 'full' || x.move === 'empty' || undefined} onClick={() => play(x.move)}>{t(x.label)}</button>)}</div>}
      </div>
      <div className={css.talk} data-tone={show ? undefined : note ? (note.ok ? 'good' : 'bad') : undefined} role="status">
        {show ? <p>{t(show.say)}</p> : over ? <p>{sim.result ? t(sim.result(s)) : ''}</p> : <>
          {note && <p>{t(note.say)}</p>}
          {guide ? now && <p><strong>{t(b('Now:', 'এবার:'))}</strong> {t(now.say)}</p> : !note && <p>{t(b('The guide is off. Make every move yourself; the report comes at the end.', 'গাইড বন্ধ। প্রতিটা চাল নিজে দাও, শেষে জানবে কোথায় কী হলো।'))}</p>}
        </>}
        {!over && !show && now && <button type="button" className={css.skip} onClick={skip}>{t(b('Skip this move', 'এই চালটা বাদ দাও'))}</button>}
        <span className={css.count}>{t(b('Moves: {n}', 'চাল: {n}'), { n: show ? show.n : log.length })}</span>
      </div>
      {over && (
        <div ref={report} className={css.report}>
          <div className={css.top}>
            <div className={css.ring} style={{ '--p': `${over.pct}%` } as React.CSSProperties}><b>{t('{n}', { n: over.pct })}%</b></div>
            <div><h3>{t(over.pct === 100 ? b('Perfect!', 'নিখুঁত!') : over.pct >= 80 ? b('Very good', 'খুব ভালো') : over.pct >= 50 ? b('Getting there', 'হচ্ছে, আরেকটু') : b('Now you know what to look at', 'এখন জানো কোথায় খেয়াল রাখতে হবে'))}</h3>
              <p>{t(b('{r} right moves, {w} wrong.', '{r}টা ঠিক চাল, {w}টা ভুল।'), { r: right, w: wrong })}{skipped > 0 && ` ${t(b('You skipped {n}; they give no points.', '{n}টা বাদ দিয়েছ; ওগুলোতে পয়েন্ট নেই।'), { n: skipped })}`}{over.left > 0 && ` ${t(b('{n} moves were still missing.', 'আরও {n}টা চাল বাকি ছিল।'), { n: over.left })}`}{over.record && over.pct > 0 && ` ${t(b('That is your best result.', 'এটাই তোমার সেরা ফল।'))}`}</p>
              <div className={css.acts}>
                {guide ? <button type="button" className={css.go} onClick={() => { onGuide(false); again() }}>{t(b('Now without the guide', 'এবার গাইড ছাড়া'))}</button> : <button type="button" className={css.go} onClick={() => again()}>{t(b('New task', 'নতুন কাজ'))}</button>}
                {!guide && over.pct < 100 && <button type="button" onClick={() => again(first)}>{t(b('Same task again', 'একই কাজ আবার'))}</button>}
                <button type="button" onClick={() => (show ? again() : void watch())}>{t(show ? b('Stop', 'থামাও') : b('See the right way', 'ঠিক উপায়টা দেখি'))}</button>
              </div></div>
          </div>
          {bad.length > 0 && !show && <><h4>{t(b('What went wrong', 'কোথায় ভুল হলো'))}</h4>
            <ol className={css.review}>{bad.slice(0, 12).map((e, i) => <li key={i}><div className={css.mini} aria-hidden="true"><View s={(sim.showAfter && sim.apply(e.s, e.move)) || e.s} guide={false} still /></div><div><strong>{t(b('Move {n}', 'চাল {n}'), { n: log.indexOf(e) + 1 })}</strong><p>{t(sim.tell(e.s, e.move))} {sim.because?.(e.s, e.move) && t(sim.because(e.s, e.move)!)}</p>{e.next && <p className={css.better}>{t(b('Better:', 'ঠিক হতো:'))} {t(e.next.say)} {t(e.next.why)}</p>}</div></li>)}</ol></>}
        </div>
      )}
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- every world has its own kind of state
export default function Challenge({ sims, start }: { sims: Sim<any>[]; start?: string }) {
  const t = useT()
  const [k, setK] = useState(() => Math.max(0, sims.findIndex((x) => x.id === start)))
  const [guide, setGuide] = useState(true)
  return (
    <div className={css.lab}>
      {sims.length > 1 && <div className={css.which}><LiquidTabs label={t(b('Algorithm', 'কোনটা'))} active={k}>{sims.map((x, i) => <button key={x.id} type="button" data-tab aria-pressed={i === k} onClick={() => setK(i)}>{t(x.name)}</button>)}</LiquidTabs></div>}
      <Play key={sims[k].id} sim={sims[k]} guide={guide} onGuide={setGuide} />
    </div>
  )
}
