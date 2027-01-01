'use client'

import { createContext, useContext, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import Link from 'next/link'
import ui from '@/components/ui/Glass.module.css'
import Rich from '@/components/ui/Rich'
import Party from '@/components/ui/Party'
import { useT, type L } from '@/lib/lang'
import { finishStep, useSteps } from '@/lib/progress'
import { sameOutput } from '@/lib/py'
import CodeEditor, { Code, Screen } from './CodeEditor'
import Install, { Ticks } from './Install'
import { checkCode, type Verdict } from './check'
import { JOURNEYS, journeyHref, notesHref, type Journey } from './tracks'
import type { JStep, Stop } from './types'
import styles from './Journey.module.css'

// Plays one stop: read, type, answer, repair, sort the lines, then do it on your own computer.
// A step gives 100 points on the first try, a bit less for each wrong try, 30 after "Show me the answer".

const b = (en: string, bn: string): L => ({ en, bn })
const Trip = createContext<Journey>(JOURNEYS.python)
const PRAISE = [b('Correct!', 'একদম ঠিক!'), b('Yes, that works.', 'হ্যাঁ, এটাই কাজ করে।'), b('Well done.', 'দারুণ হয়েছে।'), b('You got it.', 'পেরেছ!')]
type Props<K extends JStep['k']> = { step: Extract<JStep, { k: K }>; done: boolean; pass: (score: number, tries: number, say?: L) => void; fail: (say: L) => void; clear: () => void }
const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
const points = (tries: number) => Math.max(40, 100 - (tries - 1) * 20)

function RunExample({ code }: { code: string }) {
  const t = useT(), { run } = useContext(Trip)
  const [out, setOut] = useState<string | null>(null)
  const asks = /input\(|scanf\(/.test(code)
  return <div className={styles.example}><Code>{code}</Code>{out === null ? <button type="button" className={ui.pill} onClick={() => void run(code, ['15']).then((r) => setOut(r.screen))}>{t(asks ? b('Run it, and type 15', 'চালাও, আর 15 টাইপ করো') : b('Run it', 'চালাও'))}</button> : <Screen label={t(b('Screen', 'পর্দা'))} tone="good">{out}</Screen>}</div>
}

function Read({ step, done, pass }: Props<'read'>) {
  const t = useT()
  return <><h2>{t(step.title)}</h2>{step.text.map((x, i) => <p key={i}><Rich>{t(x)}</Rich></p>)}{step.code && <RunExample code={step.code} />}{!done && <Main onClick={() => pass(100, 1, b('Saved.', 'রাখা হলো।'))}>{t(b('I understand', 'বুঝেছি'))}</Main>}</>
}
const Main = ({ children, ...p }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) => <button type="button" className={styles.main} {...p}>{children}</button>

function InstallStep({ step, done, pass }: Props<'install'>) {
  const t = useT()
  const [ok, setOk] = useState(false)
  return <><h2>{t(step.title)}</h2>{step.text.map((x, i) => <p key={i}><Rich>{t(x)}</Rich></p>)}<Install lang={useContext(Trip).id} onReady={setOk} />{!done && <Main disabled={!ok} onClick={() => pass(100, 1, b('Lesson 1 is ready for you.', 'তুমি এখন তৈরি।'))}>{t(b('Done, I am ready', 'হয়ে গেছে, আমি তৈরি'))}</Main>}</>
}

function OwnStep({ step, done, pass }: Props<'own'>) {
  const t = useT()
  const [ok, setOk] = useState(false)
  return <><h2>{t(step.title)}</h2>{step.text.map((x, i) => <p key={i}><Rich>{t(x)}</Rich></p>)}{step.code && <Code>{step.code}</Code>}<Ticks tasks={step.tasks.map((text) => ({ text }))} onAll={setOk} />
    {!done && <div className={styles.row}><Main disabled={!ok} onClick={() => pass(100, 1, b('That file is really yours.', 'এই ফাইলটা সত্যিই তোমার।'))}>{t(b('All done', 'সব হয়েছে'))}</Main><button type="button" className={ui.pill} onClick={() => pass(30, 1, b('Fine. Do it when you are at a computer.', 'ঠিক আছে। কম্পিউটার পেলে করে নিও।'))}>{t(b('I have no computer now', 'এখন কম্পিউটার নেই'))}</button></div>}</>
}

function CodeStep({ step, done, pass, fail, clear }: Props<'type' | 'write' | 'fix'>) {
  const t = useT(), { id: lang, name } = useContext(Trip)
  const first = step.code ?? ''
  const [code, setCode] = useState(first)
  const [tries, setTries] = useState(0)
  const [hints, setHints] = useState(0)
  const [seen, setSeen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [v, setV] = useState<Verdict | null>(null)
  const check = async () => {
    if (busy) return
    setBusy(true)
    const n = tries + 1
    try {
      const r = await checkCode(code, step, lang)
      setV(r); setTries(n)
      if (r.ok) pass(seen ? 30 : points(n), n, step.k === 'type' ? step.after : undefined)
      else fail(r.say)
    } catch { fail(b(`${name} could not be loaded. Check your internet and press the button again.`, `${name} লোড হয়নি। ইন্টারনেট দেখে আবার বোতামটা চাপো।`)) }
    setBusy(false)
  }
  return (
    <div className={styles.work}>
      <div className={styles.task}>
        {step.k === 'type' ? <><h2>{t(step.title)}</h2>{step.text.map((x, i) => <p key={i}><Rich>{t(x)}</Rich></p>)}<Code>{step.answer}</Code></> : <h2 className={styles.ask}><Rich>{t(step.ask)}</Rich></h2>}
        {step.hints.slice(0, hints).map((h, i) => <p key={i} className={styles.hint}><Rich>{t(h)}</Rich></p>)}
        {seen && step.k !== 'type' && <><p className={styles.hint}>{t(b('One correct answer. Read it, then write it yourself.', 'একটা সঠিক উত্তর। পড়ো, তারপর নিজে লেখো।'))}</p><Code>{step.answer}</Code></>}
        {!done && <div className={styles.row}>
          {hints < step.hints.length && <button type="button" className={ui.pill} onClick={() => setHints(hints + 1)}>{t(hints ? b('One more hint', 'আরেকটা ইঙ্গিত') : b('Give me a hint', 'একটু ইঙ্গিত দাও'))}</button>}
          {tries >= 2 && !seen && step.k !== 'type' && <button type="button" className={ui.pill} onClick={() => setSeen(true)}>{t(b('Show me the answer', 'উত্তরটা দেখাও'))}</button>}
        </div>}
      </div>
      <div className={styles.desk}>
        <CodeEditor lang={lang} value={code} onChange={(s) => { setCode(s); if (!done) clear() }} onRun={() => void check()} label={t(b('Write your code here', 'এখানে কোড লেখো'))} badLine={v?.ok === false ? v.line : null} />
        <div className={styles.row}><Main onClick={() => void check()} disabled={busy}>{busy ? t(b('Checking…', 'দেখা হচ্ছে…')) : t(done ? b('Run again', 'আবার চালাও') : b('Run and check', 'চালাও আর দেখো'))}</Main>{first !== '' && code !== first && <button type="button" className={ui.pill} onClick={() => { setCode(first); clear() }}>{t(b('Start over', 'আবার শুরু'))}</button>}</div>
        {v && v.screen !== '' && <Screen label={t(b('Your screen', 'তোমার পর্দা'))} tone={v.ok ? 'good' : 'bad'}>{v.screen}</Screen>}
        {v?.want !== undefined && !v.ok && <Screen label={t(b('It should be', 'হওয়ার কথা'))}>{v.want}</Screen>}
      </div>
    </div>
  )
}

function Mcq({ step, done, pass, fail }: Props<'mcq'>) {
  const t = useT()
  const [order] = useState(() => shuffle(step.options.map((_, i) => i)))
  const [wrong, setWrong] = useState<number[]>([])
  const pick = (i: number) => {
    if (done || wrong.includes(i)) return
    if (i === step.right) pass(points(wrong.length + 1), wrong.length + 1, step.why)
    else { setWrong([...wrong, i]); fail(b('Not this one. Read the question again and choose another.', 'এটা নয়। প্রশ্নটা আবার পড়ে অন্যটা বেছে নাও।')) }
  }
  return <><h2 className={styles.ask}><Rich>{t(step.ask)}</Rich></h2>{step.code && <Code>{step.code}</Code>}
    <div className={styles.options}>{order.map((i) => { const o = step.options[i]; return <button key={i} type="button" onClick={() => pick(i)} data-state={done && i === step.right ? 'right' : wrong.includes(i) ? 'wrong' : undefined} aria-disabled={done || wrong.includes(i)}>{typeof o === 'string' ? <code>{o}</code> : t(o)}</button> })}</div></>
}

function Predict({ step, done, pass, fail, clear }: Props<'predict'>) {
  const t = useT(), { run } = useContext(Trip)
  const [text, setText] = useState('')
  const [tries, setTries] = useState(0)
  const [out, setOut] = useState('')
  const check = async () => {
    if (!text.trim() || done) return
    const r = await run(step.code), n = tries + 1
    setTries(n)
    if (sameOutput(r.out, text.trim())) { setOut(r.out); pass(points(n), n, step.why) }
    else fail(n < 2 ? b('Not that. Go through the code line by line, with your finger.', 'ওটা নয়। আঙুল রেখে লাইন ধরে ধরে কোডটা পড়ো।') : b(`Not yet. Think about this: ${step.why.en}`, `এখনো হয়নি। এটা ভাবো: ${step.why.bn}`))
  }
  return <><h2 className={styles.ask}>{t(step.ask ?? b('What will this print?', 'এটা কী দেখাবে?'))}</h2><Code>{step.code}</Code>
    {done ? <Screen label={t(b('Screen', 'পর্দা'))} tone="good">{out || text}</Screen> : <form className={styles.guess} onSubmit={(e) => { e.preventDefault(); void check() }}><input value={text} onChange={(e) => { setText(e.target.value); clear() }} aria-label={t(b('Your answer', 'তোমার উত্তর'))} placeholder={t(b('Your answer', 'তোমার উত্তর'))} autoComplete="off" autoCapitalize="none" spellCheck={false} /><button type="submit" className={styles.main} disabled={!text.trim()}>{t(b('Check', 'দেখো'))}</button></form>}</>
}

function Order({ step, done, pass, fail, clear }: Props<'order'>) {
  const t = useT(), { id: lang } = useContext(Trip)
  const [lines, setLines] = useState(() => { let r = shuffle(step.lines); while (r.join() === step.lines.join()) r = shuffle(step.lines); return r })
  const [tries, setTries] = useState(0)
  const [held, setHeld] = useState<number | null>(null)
  const box = useRef<HTMLOListElement>(null)
  const move = (from: number, to: number) => { if (to < 0 || to >= lines.length || from === to) return; const n = [...lines]; n.splice(to, 0, ...n.splice(from, 1)); setLines(n); clear() }
  const drag = (e: PointerEvent<HTMLElement>, i: number) => {
    if (done || (e.target as HTMLElement).closest('button')) return
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setHeld(i)
  }
  const over = (e: PointerEvent<HTMLElement>) => {
    if (held === null || !box.current) return
    const rows = [...box.current.children].map((c) => c.getBoundingClientRect()), to = rows.findIndex((r) => e.clientY < r.bottom)
    const k = to === -1 ? lines.length - 1 : to
    if (k !== held) { move(held, k); setHeld(k) }
  }
  const check = async () => {
    const n = tries + 1, r = await checkCode(lines.join('\n'), { answer: step.lines.join('\n') }, lang)
    setTries(n)
    if (r.ok) pass(points(n), n, step.why); else fail(r.say)
  }
  return <><h2 className={styles.ask}><Rich>{t(step.ask)}</Rich></h2>
    <ol ref={box} className={styles.lines}>{lines.map((l, i) => (
      <li key={l} data-held={held === i || undefined} onPointerDown={(e) => drag(e, i)} onPointerMove={over} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.1M15 6h.1M9 12h.1M15 12h.1M9 18h.1M15 18h.1" /></svg><code>{l}</code>
        {!done && <span><button type="button" aria-label={t(b('Move up', 'উপরে নাও'))} disabled={i === 0} onClick={() => move(i, i - 1)}><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg></button><button type="button" aria-label={t(b('Move down', 'নিচে নাও'))} disabled={i === lines.length - 1} onClick={() => move(i, i + 1)}><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg></button></span>}
      </li>))}</ol>
    {!done && <Main onClick={() => void check()}>{t(b('Check the order', 'ক্রম দেখো'))}</Main>}</>
}

export default function JourneyPlayer({ journey, stop, stopNo, next, start }: { journey: Journey; stop: Stop; stopNo: number; next?: Stop; start?: number }) {
  const t = useT()
  const steps = useSteps()
  const key = (s: JStep) => `${journey.id}/${stop.id}-${s.id}`
  const [at, setAt] = useState(() => { if (start !== undefined) return start; const i = stop.steps.findIndex((s) => !steps[key(s)]); return i === -1 ? 0 : i })
  const [round, setRound] = useState(0) // a new number clears the step
  const [state, setState] = useState<{ ok: boolean; say: L } | null>(null)
  const [party, setParty] = useState(0)
  const [end, setEnd] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const step = stop.steps[at], total = stop.steps.length
  const lit = stop.steps.filter((s) => steps[key(s)]).length
  const average = useMemo(() => { const d = stop.steps.map((s) => steps[`${journey.id}/${stop.id}-${s.id}`]?.score ?? 0); return Math.round(d.reduce((a, c) => a + c, 0) / d.length) }, [steps, stop, journey])

  useEffect(() => { void journey.load().catch(() => {}) }, [journey])
  const go = (i: number) => { setAt(i); setRound((r) => r + 1); setState(null); setEnd(false); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const pass = (score: number, tries: number, say?: L) => {
    if (state?.ok) return
    finishStep(journey.id, `${stop.id}-${step.id}`, score, tries)
    setState({ ok: true, say: say ?? PRAISE[at % PRAISE.length] }); setParty((p) => p + 1)
  }
  const forward = () => { if (at + 1 < total) go(at + 1); else { setEnd(true); setParty((p) => p + 1); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) } }
  const props = { done: !!state?.ok, pass, fail: (say: L) => setState({ ok: false, say }), clear: () => setState((s) => (s && !s.ok ? null : s)) }
  const p = <K extends JStep['k']>() => ({ step: step as Extract<JStep, { k: K }>, ...props })

  return (
    <Trip.Provider value={journey}><div className={`${ui.wrap} ${styles.play}`} ref={top}>
      <Party go={party} big={end} />
      <div className={styles.playTop}>
        <Link href={journeyHref(journey.id)} className={styles.back}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>{t(b('Road map', 'রোড ম্যাপ'))}</Link>
        <h1>{t(b('Stop {n}: {name}', 'ধাপ {n}: {name}'), { n: stopNo, name: t(stop.title) })}</h1>
        {stop.lesson && <Link href={notesHref(journey.id, stop.lesson)} className={styles.back}>{t(b('Notes', 'নোট'))}</Link>}
      </div>
      <div className={styles.starRow} role="group" aria-label={t(b('{n} of {m} steps finished', '{m}টার মধ্যে {n}টা ধাপ শেষ'), { n: lit, m: total })}>
        {stop.steps.map((s, i) => <button key={s.id} type="button" onClick={() => go(i)} data-lit={!!steps[key(s)] || undefined} aria-current={!end && i === at ? 'step' : undefined} aria-label={t(b('Step {n}', 'ধাপ {n}'), { n: i + 1 })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c.9 5.300 2.900 8 9.500 9.500-6.600 1.500-8.600 4.200-9.500 9.500-.9-5.300-2.900-8-9.500-9.500 6.600-1.500 8.600-4.200 9.500-9.500z" /></svg></button>)}
      </div>

      {end ? (
        <section className={`${ui.glass} ${styles.sheet} ${styles.finish}`}>
          <h2>{t(lit === total ? b('Stop finished!', 'ধাপ শেষ!') : b('Nearly there', 'প্রায় শেষ'))}</h2>
          <p>{t(lit === total ? b('Your score here is {n}%.', 'এখানে তোমার স্কোর {n}%।') : b('{n} of {m} stars are lit. The dark ones are still waiting above.', '{m}টার মধ্যে {n}টা তারা জ্বলেছে। বাকিগুলো উপরে অপেক্ষা করছে।'), { n: lit === total ? average : lit, m: total })}</p>
          <div className={styles.row}>
            {next && <Link href={journeyHref(journey.id, next.id)} className={styles.main}>{t(b('Next: {name}', 'পরের ধাপ: {name}'), { name: t(next.title) })}</Link>}
            {!next && <Link href={journey.end.href} className={styles.main}>{t(journey.end.label)}</Link>}
            <Link href={journeyHref(journey.id)} className={ui.pill}>{t(b('Back to the road map', 'রোড ম্যাপে ফেরো'))}</Link>
          </div>
        </section>
      ) : (
        <>
          <section className={`${ui.glass} ${styles.sheet}`} key={`${stop.id}-${step.id}-${round}`}>
            {step.k === 'read' ? <Read {...p<'read'>()} /> : step.k === 'install' ? <InstallStep {...p<'install'>()} /> : step.k === 'own' ? <OwnStep {...p<'own'>()} />
              : step.k === 'mcq' ? <Mcq {...p<'mcq'>()} /> : step.k === 'predict' ? <Predict {...p<'predict'>()} /> : step.k === 'order' ? <Order {...p<'order'>()} /> : <CodeStep {...p<'type' | 'write' | 'fix'>()} />}
          </section>
          <div className={styles.verdict} data-tone={state ? (state.ok ? 'good' : 'bad') : undefined} role="status">
            <p>{state ? <Rich>{t(state.say)}</Rich> : t(b('Step {n} of {m}', '{m}টার মধ্যে ধাপ {n}'), { n: at + 1, m: total })}</p>
            {state?.ok ? <button type="button" className={styles.main} onClick={forward} autoFocus>{t(at + 1 < total ? b('Next step', 'পরের ধাপ') : b('Finish', 'শেষ করো'))}</button>
              : <button type="button" className={ui.pill} onClick={forward}>{t(b('Skip', 'বাদ দাও'))}</button>}
          </div>
        </>
      )}
    </div></Trip.Provider>
  )
}
