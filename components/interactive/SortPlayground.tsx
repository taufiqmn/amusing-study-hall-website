'use client'

import { sfx } from '@/lib/sfx'
import Say from '@/components/interactive/ds/Say'
import Tx from '@/components/ui/Tx'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTheme } from '@/lib/theme-context'
import { LiquidTabs } from '@/components/ui/Liquid'
import type { SortScene } from './ds/SortScene'
import CodePanel from './ds/CodePanel'
import { ALGOS, DEFAULT_NUMS, isAlgo, record, type Algo } from './ds/sorts'
import { Segment, SizePicker } from './ds/LabParts'
import lab from './ds/Lab.module.css'
import styles from './SortPlayground.module.css'

// SORTING: five algorithms on the same glass shelf, with the running line of code beside it.
// In lessons:  { "b": "interactive", "name": "sort-visualizer", "props": { "algo": "merge" } }
// Straight to one of them:  /tools?tool=quick-sort

type Speed = 'slow' | 'normal' | 'fast'
const RATE: Record<Speed, number> = { slow: 0.55, normal: 1, fast: 2.6 }
const SPEEDS: { id: Speed; label: string }[] = [{ id: 'slow', label: 'Slow' }, { id: 'normal', label: 'Normal' }, { id: 'fast', label: 'Fast' }]
const MIN = 3, MAX = 9
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const random = (n: number) => Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 94))

const TIPS: Record<Algo, string> = { bubble: 'শেখা সবচেয়ে সহজ, লম্বা লিস্টে ধীর।', selection: 'বদল খুব কম, কিন্তু তুলনা সবসময় সমান।', insertion: 'ছোট বা প্রায় সাজানো লিস্টে দারুণ।', quick: 'সাধারণত এখানে সবচেয়ে দ্রুত, তবে খারাপ pivot হলে ধীর।', merge: 'সবসময় দ্রুত, তবে আরেকটা array লাগে।' }

export default function SortPlayground({ algo: given, nums: start = DEFAULT_NUMS }: { algo?: Algo; nums?: number[] }) {
  const { theme } = useTheme()
  const asked = (useSearchParams()?.get('tool') || '').replace(/-sort$/, '')
  const [algo, setAlgo] = useState<Algo>(() => given ?? (isAlgo(asked) ? asked : 'bubble'))
  const [nums, setNums] = useState<number[]>(start)
  const [typed, setTyped] = useState(start.join(', '))
  const [wrong, setWrong] = useState('')
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<Speed>('normal')
  const [flat, setFlat] = useState(false)
  const [ready, setReady] = useState(false)

  const frames = useMemo(() => record(algo, nums), [algo, nums])
  const info = ALGOS.find((a) => a.id === algo)!
  const frame = frames[Math.min(at, frames.length - 1)]
  const last = frames.length - 1

  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<SortScene | null>(null)
  const live = useRef({ theme, playing: false, rate: 1, at: 0, run: 0 })
  useEffect(() => { live.current.theme = theme; scene.current?.setTheme(theme) }, [theme])
  useEffect(() => { live.current.rate = RATE[speed] }, [speed])

  useEffect(() => {
    let gone = false
    const now = live.current
    import('./ds/SortScene').then(({ SortScene }) => {
      if (gone || !host.current) return
      try { scene.current = new SortScene(host.current, now.theme); setReady(true) } catch (e) { console.warn('3D view unavailable', e); setFlat(true) }
    }).catch(() => setFlat(true))
    return () => { gone = true; now.playing = false; now.run++; scene.current?.dispose(); scene.current = null }
  }, [])

  useEffect(() => { if (ready) scene.current?.load(nums, algo, frames[0]) }, [ready, nums, algo, frames])

  const stop = () => { live.current.playing = false; live.current.run++; setPlaying(false) }
  const goTo = useCallback((i: number, ms: number, loud = false) => {
    const k = Math.max(0, Math.min(frames.length - 1, i)), f = frames[k]
    if (loud) sfx(k === frames.length - 1 ? 'end' : f.kind === 'move' ? 'drop' : f.kind === 'good' ? 'good' : 'tick', 3)
    live.current.at = k; setAt(k)
    return scene.current ? scene.current.show(frames[k], ms) : wait(ms)
  }, [frames])

  const play = async () => {
    const me = live.current
    if (me.playing) { stop(); return }
    const run = ++me.run
    me.playing = true; setPlaying(true)
    if (me.at >= last) await goTo(0, 500)
    while (me.playing && run === me.run && me.at < last) {
      const f = frames[me.at + 1]
      await Promise.all([goTo(me.at + 1, (f.kind === 'move' ? 640 : 380) / me.rate, true), wait((f.kind === 'move' ? 900 : f.kind === 'good' ? 1050 : 820) / me.rate)])
    }
    if (run === me.run) { me.playing = false; setPlaying(false) }
  }

  const change = (a: Algo, n: number[]) => { stop(); live.current.at = 0; setAt(0); setAlgo(a); setNums(n); setTyped(n.join(', ')); setWrong('') }
  const applyTyped = () => {
    const n = typed.split(/[\s,]+/).filter(Boolean).map(Number)
    if (n.length < MIN || n.length > MAX) { setWrong(`Type ${MIN} to ${MAX} numbers.`); return }
    if (n.some((x) => !Number.isInteger(x) || x < 0 || x > 99)) { setWrong('Use whole numbers from 0 to 99.'); return }
    change(algo, n)
  }

  const race = useMemo(() => ALGOS.map((a) => { const f = record(a.id, nums).at(-1)!; return { ...a, cmp: f.cmp, mov: f.mov } }), [nums])
  const most = Math.max(...race.map((r) => r.cmp))
  const markAt = (i: number) => frame.marks.filter((m) => m[1] === i)

  return (
    <div className={lab.lab}>
      <div className={styles.tabs}>
        <LiquidTabs label="Algorithm" active={ALGOS.findIndex((a) => a.id === algo)}>
          {ALGOS.map((a) => <button key={a.id} type="button" data-tab aria-pressed={a.id === algo} onClick={() => a.id !== algo && change(a.id, nums)}>{a.label}</button>)}
        </LiquidTabs>
      </div>
      <div className={styles.idea}><p className="only-en">{info.idea}</p><p className="only-bn" lang="bn">{info.bn}</p></div>

      <div className={lab.bar}>
        <SizePicker value={nums.length} min={MIN} max={MAX} onChange={(n) => change(algo, n < nums.length ? nums.slice(0, n) : [...nums, ...random(n - nums.length)])} />
        <form className={styles.own} onSubmit={(e) => { e.preventDefault(); applyTyped() }}>
          <label htmlFor="sort-nums"><Tx>Numbers</Tx></label>
          <input id="sort-nums" value={typed} inputMode="text" autoComplete="off" onChange={(e) => { setTyped(e.target.value); setWrong('') }} aria-invalid={!!wrong} />
          <button type="submit"><Tx>Use these</Tx></button>
        </form>
        <div className={styles.quick}>
          <button type="button" onClick={() => change(algo, random(nums.length))}><Tx>Shuffle</Tx></button>
          <button type="button" onClick={() => { const s = [...nums].sort((a, b) => a - b); const m = Math.floor(s.length / 2); [s[m - 1], s[m]] = [s[m], s[m - 1]]; change(algo, s) }}><Tx>Almost sorted</Tx></button>
          <button type="button" onClick={() => change(algo, [...nums].sort((a, b) => b - a))}><Tx>Backwards</Tx></button>
        </div>
        <Segment label="Speed" value={speed} options={SPEEDS} onChange={setSpeed} />
      </div>
      {wrong && <p className={styles.wrong} role="alert">{wrong}</p>}

      <div className={`${lab.msg} ${frame.kind === 'good' ? lab.msgGood : ''}`}><p role="status" aria-live={playing ? 'off' : 'polite'}><Say>{frame.say}</Say></p></div>
      <div className={lab.split}>
        <div className={lab.stageCol}>
          <div className={`${lab.stage} ${flat ? lab.stageFlat : ''}`}>
            <div ref={host} className={lab.canvas} />
            {flat && <p className={lab.flatNote}>This device can&apos;t show the 3D view. The boxes below show every step.</p>}
            {!flat && <button type="button" className={lab.view} onClick={() => scene.current?.resetView()}><Tx>Reset view</Tx></button>}
            <p className={styles.count}><b>{frame.cmp}</b> <Say bn="তুলনা">compared</Say> <b>{frame.mov}</b> {algo === 'insertion' || algo === 'merge' ? <Say bn="সরানো">moved</Say> : <Say bn="বদল">swapped</Say>}</p>
          </div>
          <div className={`${lab.dock} ${styles.dock}`}>
            <button type="button" className={lab.glassBtn} disabled={at === 0} onClick={() => { stop(); void goTo(live.current.at - 1, 380, true) }}><Tx>Back</Tx></button>
            <button type="button" className={lab.primary} onClick={() => void play()}><Tx>{playing ? 'Pause' : at >= last ? 'Play again' : 'Play'}</Tx></button>
            <button type="button" className={lab.glassBtn} disabled={at >= last} onClick={() => { stop(); void goTo(live.current.at + 1, 460, true) }}><Tx>Next</Tx></button>
          </div>
        </div>
        <CodePanel topic={algo} size={nums.length} nums={nums} active={frame.tags} note={frame.note} />
      </div>

      <label className={styles.time}>
        <span><Say bn={`${last}টার মধ্যে ধাপ ${at}`}>{`Step ${at} of ${last}`}</Say></span>
        <input type="range" min={0} max={last} value={at} style={{ ['--p' as string]: `${(at / last) * 100}%` }} onChange={(e) => { stop(); void goTo(Number(e.target.value), 220) }} aria-label="Step" />
      </label>

      <div className={lab.memory}>
        <p className={lab.memTitle}><Tx>What the array looks like in memory</Tx></p>
        <div className={lab.memRow}>
          {frame.array.map((v, i) => (
            <div key={i} className={lab.cellWrap}>
              <div className={`${lab.cell} ${frame.lens.includes(i) ? lab.live : ''} ${styles.box}`} data-done={frame.slot.some((s, id) => s === i && frame.tone[id] === 'done') || undefined}>{v}</div>
              <span className={lab.cellIdx}>a[{i}]</span>
              <span className={lab.marks}>{markAt(i).map(([m]) => <b key={m} className={m === 'min' || m === 'pivot' ? lab.markGold : lab.markGreen}>{m}</b>)}</span>
            </div>
          ))}
        </div>
      </div>

      <section className={styles.race}>
        <h2><Tx>The same numbers, all five ways</Tx></h2>
        <div className={styles.rows}>
          {race.map((r) => (
            <button key={r.id} type="button" aria-pressed={r.id === algo} onClick={() => r.id !== algo && change(r.id, nums)}>
              <strong>{r.label}</strong>
              <span className={styles.track}><i style={{ width: `${(r.cmp / most) * 100}%` }} /></span>
              <span className={styles.num}><Say bn={`${r.cmp} তুলনা, ${r.mov} ${r.id === 'insertion' || r.id === 'merge' ? 'সরানো' : 'বদল'}`}>{`${r.cmp} compared, ${r.mov} ${r.id === 'insertion' || r.id === 'merge' ? 'moved' : 'swapped'}`}</Say></span>
              <span className={styles.tip}><Say bn={`${TIPS[r.id]} সাধারণত ${r.usual}, সবচেয়ে খারাপে ${r.worst}।`}>{`${r.tip} Usual time: ${r.usual}, worst: ${r.worst}.`}</Say></span>
            </button>
          ))}
        </div>
        <p><Tx>With a handful of numbers they are close. With 1,000 numbers, n² means about a million steps and n log n about ten thousand.</Tx></p>
      </section>
    </div>
  )
}
