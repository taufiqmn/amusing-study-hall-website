'use client'

import { useEffect, useRef, useState } from 'react'
import s from './learn.module.css'

type L = { lang?: string }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** runs async jobs one at a time and stops them when the reader leaves */
function useJob() {
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const run = async (job: (go: () => boolean) => Promise<void>) => {
    if (busy) return
    setBusy(true)
    await job(() => alive.current)
    if (alive.current) setBusy(false)
  }
  return { busy, run }
}

/* ---------- from text to running program ---------- */
const PIPES: Record<string, { stops: [string, string][]; loop?: boolean; end: string }> = {
  c: { stops: [['hello.c', 'your text'], ['Preprocessor', 'pastes #include'], ['Compiler', 'checks, translates'], ['Linker', 'adds printf'], ['hello.exe', 'ready to run']], end: 'Translated once. After that it runs at full speed, without the compiler.' },
  java: { stops: [['Main.java', 'your text'], ['javac', 'checks, translates'], ['Main.class', 'bytecode'], ['JVM', 'on this computer'], ['Running', 'on any system']], end: 'The same Main.class runs on Windows, Mac, Linux and Android phones. Only the JVM is different.' },
  python: { stops: [['hello.py', 'your text'], ['Read a line', 'interpreter'], ['Understand it', 'interpreter'], ['Do it', 'right now']], loop: true, end: 'Three lines, three rounds. A mistake in line 3 is found only in the third round.' },
}
export function CodePipeline({ lang = 'python' }: L) {
  const p = PIPES[lang] ?? PIPES.python
  const [at, setAt] = useState(-1)
  const [lap, setLap] = useState(0)
  const { busy, run } = useJob()
  const play = () => run(async (ok) => {
    for (let l = 1; l <= (p.loop ? 3 : 1); l++) {
      setLap(l)
      for (let i = l > 1 ? 1 : 0; i < p.stops.length && ok(); i++) { setAt(i); await wait(p.loop ? 520 : 850) }
    }
  })
  return (
    <div className={s.card}>
      <div className={s.pipe}>
        {p.stops.map(([a, b], i) => (
          <div key={a} className={`${s.stop} ${i === at ? s.stopOn : ''} ${i < at ? s.stopDone : ''}`}><b>{a}</b><span>{b}</span></div>
        ))}
      </div>
      <div className={s.row}>
        <button type="button" className={s.main} disabled={busy} onClick={play}>{at < 0 ? 'Play' : 'Play again'}</button>
        <p className={s.say} role="status">{busy ? (p.loop ? `Line ${lap} of 3: ${p.stops[at]?.[0]}` : p.stops[at]?.[0]) : at >= 0 ? p.end : 'Follow your code, one stop at a time.'}</p>
      </div>
    </div>
  )
}

/* ---------- if / elif / else ---------- */
export function BranchGate({ lang = 'python' }: L) {
  const [marks, setMarks] = useState(72)
  const py = lang === 'python'
  const gates: [string, number, string][] = [[py ? 'if marks >= 80' : 'if (marks >= 80)', 80, 'A+'], [py ? 'elif marks >= 70' : 'else if (marks >= 70)', 70, 'A'], [py ? 'elif marks >= 33' : 'else if (marks >= 33)', 33, 'Pass'], ['else', -1, 'Fail']]
  const hit = gates.findIndex(([, m]) => marks >= m)
  return (
    <div className={s.card}>
      <label className={s.slide}>marks = <b>{marks}</b><input type="range" min={0} max={100} value={marks} onChange={(e) => setMarks(+e.target.value)} style={{ ['--p' as string]: `${marks}%` }} /></label>
      <div className={s.gates}>
        <span key={hit} className={s.ball} style={{ ['--y' as string]: hit }}>{marks}</span>
        {gates.map(([q, , a], i) => (
          <div key={q} className={`${s.gate} ${i === hit ? s.gateOpen : ''} ${i < hit ? s.gateNo : ''} ${i > hit ? s.gateSkip : ''}`}>
            <code>{q}</code><span>{i < hit ? 'no, go on' : i === hit ? `yes: ${a}` : 'never asked'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- for loop as a ring ---------- */
export function LoopRing({ lang = 'python' }: L) {
  const [n, setN] = useState(3)
  const [at, setAt] = useState(-1)
  const [i, setI] = useState(0)
  const [out, setOut] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const { busy, run } = useJob()
  const py = lang === 'python'
  const S = py ? ['i = 0', `i < ${n} ?`, 'print(i)', 'i = i + 1'] : ['int i = 0', `i < ${n} ?`, lang === 'c' ? 'printf(i)' : 'println(i)', 'i++']
  const POS = [[50, 9], [90, 50], [50, 91], [10, 50]]
  const play = () => run(async (ok) => {
    setOut([]); setDone(false); setI(0); setAt(0); await wait(700)
    for (let k = 0; ok(); k++) {
      setI(k); setAt(1); await wait(620)
      if (k >= n) break
      setAt(2); setOut((o) => [...o, k]); await wait(620)
      setAt(3); setI(k + 1); await wait(560)
    }
    setDone(true)
  })
  return (
    <div className={`${s.card} ${s.two}`}>
      <div className={s.ring}>
        <svg viewBox="0 0 100 100" aria-hidden="true"><path className={s.track} d="M90 50A40 40 0 1 1 50 10" /><path className={s.track} d="M50 10A40 40 0 0 1 90 50" strokeDasharray="2 4" /></svg>
        {S.map((t, k) => <span key={k} className={`${s.node} ${at === k ? (k === 1 && done ? s.nodeStop : s.nodeOn) : ''}`} style={{ left: `${POS[k][0]}%`, top: `${POS[k][1]}%` }}>{t}</span>)}
        <span className={s.center}><em>i</em><b key={i}>{i}</b></span>
      </div>
      <div>
        <p className={s.label}>How many laps?</p>
        <div className={s.row}>{[2, 3, 5].map((k) => <button key={k} type="button" disabled={busy} aria-pressed={n === k} className={`${s.btn} ${n === k ? s.btnOn : ''}`} onClick={() => { setN(k); setAt(-1); setOut([]); setDone(false); setI(0) }}>{k}</button>)}</div>
        <button type="button" className={s.main} disabled={busy} onClick={play} style={{ marginTop: 14 }}>Start the loop</button>
        <p className={s.console}>{out.length ? out.join('  ') : ' '}</p>
        <p className={s.say} role="status">{done ? `Is ${n} < ${n}? No, so the loop ends. It printed ${n} numbers, 0 to ${n - 1}.` : at === 0 ? 'The start happens only once.' : at === 1 ? `Question: is ${i} < ${n}?` : at === 2 ? 'Yes, so do the work.' : at === 3 ? 'Take a step, then ask again.' : 'The dashed part is used once. Then it goes round.'}</p>
      </div>
    </div>
  )
}

/* ---------- try / except ---------- */
const WORDS: Record<string, { c: string; bad: string; zero: string; other: boolean }> = {
  python: { c: 'except', bad: 'ValueError', zero: 'ZeroDivisionError', other: true },
  java: { c: 'catch', bad: 'NumberFormatException', zero: 'ArithmeticException', other: false },
}
export function ErrorNet({ lang = 'python' }: L) {
  const w = WORDS[lang] ?? WORDS.python
  const [input, setInput] = useState('')
  const [at, setAt] = useState('')
  const { busy, run } = useJob()
  const err = input === '0' ? w.zero : input === 'abc' ? w.bad : ''
  const play = (v: string) => run(async (ok) => {
    setInput(v); setAt('try'); await wait(900)
    if (!ok()) return
    if (v === '4') { if (w.other) { setAt('else'); await wait(900) } } else { setAt('catch'); await wait(1300) }
    if (ok()) { setAt('finally'); await wait(900) }
    if (ok()) setAt('after')
  })
  const boxes: [string, string, string][] = [['try', 'try', `12 / number(${input || '?'})`], ['catch', w.c, err ? `caught ${err}` : 'the safety net'], ...(w.other ? [['else', 'else', 'nothing went wrong'] as [string, string, string]] : []), ['finally', 'finally', 'always runs'], ['after', 'after', 'the program goes on']]
  return (
    <div className={s.card}>
      <div className={s.row}><span className={s.label}>Send in:</span>{['4', '0', 'abc'].map((v) => <button key={v} type="button" disabled={busy} className={`${s.btn} ${input === v ? s.btnOn : ''}`} onClick={() => play(v)}>{v}</button>)}</div>
      <div className={s.net}>
        {boxes.map(([k, t, d]) => <div key={k} className={`${s.stop} ${at === k ? (k === 'catch' ? s.stopBad : s.stopOn) : ''}`}><b>{t}</b><span>{d}</span></div>)}
      </div>
      <p className={s.say} role="status">{!at ? 'One input is fine, one divides by zero, and one is not a number.' : at === 'try' ? 'Walking the tightrope…' : at === 'catch' ? `It fell! ${w.c} catches the ${err}.` : at === 'else' ? `12 / 4 = 3. No error, so else runs.` : at === 'finally' ? 'finally runs, error or no error.' : 'The program is still alive.'}</p>
    </div>
  )
}

/* ---------- list comprehension ---------- */
export function ComprehensionBelt() {
  const nums = [3, 8, 5, 10]
  const [at, setAt] = useState(-1)
  const [out, setOut] = useState<number[]>([])
  const { busy, run } = useJob()
  const play = () => run(async (ok) => {
    setOut([])
    for (let i = 0; i < nums.length && ok(); i++) { setAt(i); await wait(800); if (nums[i] % 2 === 0) setOut((o) => [...o, nums[i] * 10]); await wait(500) }
    if (ok()) setAt(9)
  })
  const n = nums[at]
  return (
    <div className={s.card}>
      <p className={s.formula}><span className={at >= 0 && at < 9 && n % 2 === 0 ? s.lit : ''}>[n * 10</span> <span className={at >= 0 && at < 9 ? s.lit : ''}>for n in nums</span> <span className={at >= 0 && at < 9 ? (n % 2 ? s.litBad : s.lit) : ''}>if n % 2 == 0]</span></p>
      <div className={s.belt}>
        <div>{nums.map((x, i) => <i key={x} className={`${s.chip} ${i === at ? (x % 2 ? s.chipBad : s.chipOn) : ''} ${i < at ? s.chipGone : ''}`}>{x}</i>)}</div>
        <span className={s.gateword}>{at >= 0 && at < 9 ? (n % 2 ? 'odd: dropped' : 'even: × 10') : 'the test'}</span>
        <div>{out.map((x) => <i key={x} className={`${s.chip} ${s.chipNew}`}>{x}</i>)}</div>
      </div>
      <button type="button" className={s.main} disabled={busy} onClick={play}>Run the belt</button>
    </div>
  )
}
