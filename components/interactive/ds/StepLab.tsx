'use client'

import { sfx } from '@/lib/sfx'
import Say from '@/components/interactive/ds/Say'
import Tx from '@/components/ui/Tx'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTheme } from '@/lib/theme-context'
import type { ThemeName } from './GlassScene'
import type { Step } from './basics'
import { Segment } from './LabParts'
import lab from './Lab.module.css'
import look from '../SortPlayground.module.css'

// The player behind Array, Linked list, Tower of Hanoi and Search: scene, Play, Back, Next,
// a slider, the message and the code. Each tool only says what its steps are.

export type StepScene<F> = {
  show(f: F, ms: number): Promise<void>; setTheme(t: ThemeName): void
  resetView(): unknown; dispose(): void; onPick: (index: number) => void
}
type Speed = 'slow' | 'normal' | 'fast'
const RATE: Record<Speed, number> = { slow: 0.55, normal: 1, fast: 2.6 }
const SPEEDS: { id: Speed; label: string }[] = [{ id: 'slow', label: 'Slow' }, { id: 'normal', label: 'Normal' }, { id: 'fast', label: 'Fast' }]
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export default function StepLab<F extends Step>({ frames, start = 'wait', make, view, controls, code, corner, below, dock, onPick, pace = 1 }: {
  frames: F[]
  /** play = run by itself, end = jump to the last step, wait = stay on the first */
  start?: 'play' | 'end' | 'wait'
  make?: (host: HTMLElement, theme: ThemeName) => Promise<StepScene<F>>
  /** a flat picture instead of a 3D scene */
  view?: (f: F) => ReactNode
  controls: ReactNode; code: (f: F) => ReactNode; corner?: (f: F) => ReactNode; below?: (f: F) => ReactNode
  /** replaces Back, Play and Next */
  dock?: ReactNode; onPick?: (i: number) => void; pace?: number
}) {
  const { theme } = useTheme()
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<Speed>('normal')
  const [flat, setFlat] = useState(false)
  const [ready, setReady] = useState(false)
  const last = frames.length - 1
  const frame = frames[Math.min(at, last)]

  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<StepScene<F> | null>(null)
  const live = useRef({ theme, rate: 1, at: 0, run: 0, frames, make })
  const pick = useRef(onPick)
  useEffect(() => { pick.current = onPick })
  useEffect(() => { live.current.theme = theme; scene.current?.setTheme(theme) }, [theme])
  useEffect(() => { live.current.rate = RATE[speed] * pace }, [speed, pace])

  useEffect(() => {
    let gone = false
    const me = live.current
    if (!me.make) { setReady(true); return }
    me.make(host.current!, me.theme).then((s) => {
      if (gone) { s.dispose(); return }
      s.onPick = (i) => pick.current?.(i)
      scene.current = s
      setReady(true)
    }).catch((e) => { console.warn('3D view unavailable', e); if (!gone) { setFlat(true); setReady(true) } })
    return () => { gone = true; me.run++; scene.current?.dispose(); scene.current = null }
  }, [])

  const goTo = useCallback((i: number, ms: number, loud = false) => {
    const me = live.current, k = Math.max(0, Math.min(me.frames.length - 1, i))
    if (loud && k !== me.at) { const f = me.frames[k]; sfx(f.kind === 'move' ? 'drop' : f.kind === 'bad' ? 'wrong' : f.kind === 'good' ? (k === me.frames.length - 1 ? 'end' : 'good') : 'tick', 3) }
    me.at = k; setAt(k)
    return scene.current ? scene.current.show(me.frames[k], ms) : wait(ms)
  }, [])
  const stop = useCallback(() => { live.current.run++; setPlaying(false) }, [])
  const play = useCallback(async () => {
    const me = live.current, run = ++me.run
    setPlaying(true)
    if (me.at >= me.frames.length - 1) await goTo(0, 500)
    while (run === me.run && me.at < me.frames.length - 1) {
      const f = me.frames[me.at + 1], move = f.kind === 'move'
      await Promise.all([goTo(me.at + 1, (move ? 720 : 420) / me.rate, true), wait((move ? 1050 : f.kind === 'info' ? 1000 : 1200) / me.rate)])
    }
    if (run === me.run) setPlaying(false)
  }, [goTo])

  // new steps arrived
  useEffect(() => {
    if (!ready) return
    const me = live.current
    me.run++; me.frames = frames; me.at = 0
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the player follows the steps it is given
    setPlaying(false)
    if (start === 'play') { me.at = -1; void play() }
    else void goTo(start === 'end' ? frames.length - 1 : 0, 700)
  }, [frames, start, ready, goTo, play])

  return (
    <div className={lab.lab}>
      <div className={lab.bar}>{controls}<Segment label="Speed" value={speed} options={SPEEDS} onChange={setSpeed} /></div>
      <div className={`${lab.msg} ${frame.kind === 'good' ? lab.msgGood : frame.kind === 'bad' ? lab.msgBad : ''}`}><p role="status" aria-live={playing ? 'off' : 'polite'}><Say bn={frame.bn}>{frame.say}</Say></p></div>
      <div className={lab.split}>
        <div className={lab.stageCol}>
          <div className={`${lab.stage} ${flat ? lab.stageFlat : ''}`}>
            {view ? <div className={look.flat}>{view(frame)}</div> : <div ref={host} className={lab.canvas} />}
            {flat && <p className={lab.flatNote}>This device can&apos;t show the 3D view. The text and the boxes below show every step.</p>}
            {!flat && !view && <button type="button" className={lab.view} onClick={() => scene.current?.resetView()}><Tx>Reset view</Tx></button>}
            {corner && <p className={look.count}>{corner(frame)}</p>}
          </div>
          <div className={`${lab.dock} ${look.dock}`}>
            {dock ?? (<>
              <button type="button" className={lab.glassBtn} disabled={at === 0} onClick={() => { stop(); void goTo(live.current.at - 1, 380, true) }}><Tx>Back</Tx></button>
              <button type="button" className={lab.primary} disabled={last === 0} onClick={() => (playing ? stop() : void play())}><Tx>{playing ? 'Pause' : at >= last && last > 0 ? 'Play again' : 'Play'}</Tx></button>
              <button type="button" className={lab.glassBtn} disabled={at >= last} onClick={() => { stop(); void goTo(live.current.at + 1, 460, true) }}><Tx>Next</Tx></button>
            </>)}
          </div>
        </div>
        {code(frame)}
      </div>
      {!dock && last > 0 && (
        <label className={look.time}>
          <span><Say bn={`${last}টার মধ্যে ধাপ ${Math.max(0, at)}`}>{`Step ${Math.max(0, at)} of ${last}`}</Say></span>
          <input type="range" min={0} max={last} value={Math.max(0, at)} style={{ ['--p' as string]: `${(Math.max(0, at) / last) * 100}%` }} onChange={(e) => { stop(); void goTo(Number(e.target.value), 220) }} aria-label="Step" />
        </label>
      )}
      {below?.(frame)}
    </div>
  )
}
