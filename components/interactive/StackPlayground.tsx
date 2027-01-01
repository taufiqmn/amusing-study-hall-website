'use client'

import { sfx } from '@/lib/sfx'
import Tx from '@/components/ui/Tx'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/theme-context'
import type { StackScene } from './ds/StackScene'
import CodePanel from './ds/CodePanel'
import { MemoryStrip, Message, Missions, PACES, Segment, SizePicker, type Cell, type Tone } from './ds/LabParts'
import { paceSpeed, useStepper } from './ds/useStepper'
import styles from './ds/Lab.module.css'

// STACK PLAYGROUND: a glass box you can turn, with the real program beside it.
// Works in lessons too:  { "b": "interactive", "name": "stack-playground", "props": { "defaultSize": 5 } }

const MIN = 3, MAX = 8
const MISSIONS = [
  { id: 'overflow', text: 'Push until the stack overflows' },
  { id: 'middle', text: 'Click a block that is not on top' },
  { id: 'underflow', text: 'Pop when nothing is left' },
]

const startMemory = (size: number, initial: number[]) => Array.from({ length: size }, (_, i) => initial[i] ?? null)
const clampSize = (n: number) => Math.max(MIN, Math.min(MAX, Math.round(n) || 5))

export default function StackPlayground({ defaultSize = 5, initial = [] }: { defaultSize?: number; initial?: number[] }) {
  const { theme } = useTheme()
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<StackScene | null>(null)
  const [flat, setFlat] = useState(false)

  const [size, setSize] = useState(() => clampSize(defaultSize))
  const [memory, setMemory] = useState<(number | null)[]>(() => startMemory(clampSize(defaultSize), initial))
  const [top, setTop] = useState(() => Math.min(initial.length, clampSize(defaultSize)) - 1)
  const [value, setValue] = useState(String((initial[initial.length - 1] ?? 0) + 10))
  const [active, setActive] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState<{ text: string; tone: Tone }>({ text: 'Type a number and press Push. Drag the box to look around it.', tone: 'info' })
  const [done, setDone] = useState<string[]>([])
  const { pace, setPace, busy, waiting, next, pause, run } = useStepper()

  // latest values for the scene, which loads after the first render
  const live = useRef({ size, memory, top, theme, pace })
  useEffect(() => { live.current = { size, memory, top, theme, pace } })

  useEffect(() => {
    let gone = false
    import('./ds/StackScene').then(({ StackScene }) => {
      if (gone || !host.current) return
      try {
        const s = new StackScene(host.current, live.current.theme, live.current.size)
        s.build(live.current.size, live.current.memory, live.current.top)
        s.setSpeed(paceSpeed(live.current.pace))
        scene.current = s
      } catch (e) { console.warn('3D view unavailable', e); setFlat(true) }
    }).catch(() => setFlat(true))
    return () => { gone = true; scene.current?.dispose(); scene.current = null }
  }, [])

  useEffect(() => { scene.current?.setTheme(theme) }, [theme])
  useEffect(() => { scene.current?.setSpeed(paceSpeed(pace)) }, [pace])

  const say = (text: string, tone: Tone = 'info', tags: string[] = [], value = '') => { setMsg({ text, tone }); setActive(tags); setNote(value); sfx(tone === 'bad' ? 'wrong' : tags.some((x) => /store|pop.move|deq.(move|reset)/.test(x)) ? 'drop' : 'tick', 3) }
  const finish = (id: string) => setDone((d) => (d.includes(id) ? d : [...d, id]))

  const reset = (n = size) => {
    const empty = startMemory(n, [])
    setSize(n); setMemory(empty); setTop(-1); setValue('10')
    say(`New stack with ${n} places. top = -1, so it is empty.`)
    scene.current?.build(n, empty, -1)
  }

  const push = () => run(async () => {
    const v = parseInt(value, 10)
    if (Number.isNaN(v)) { say('Type a whole number first, for example 10.', 'bad'); return }
    const s = scene.current
    say(`push(${v}): is there room? top is ${top}, the last index is ${size - 1}.`, 'info', ['push.check'], `top is ${top}`)
    await s?.carry(v)
    await pause(700)
    if (top === size - 1) {
      say(`Stack overflow. top is already ${top}, the last index, so ${v} has nowhere to go.`, 'bad', ['push.full'])
      finish('overflow')
      await s?.overflow()
      await pause(500)
      setActive([])
      return
    }
    const t = top + 1
    say(`There is room. Move top up first: ${top} becomes ${t}.`, 'info', ['push.move'], `top is now ${t}`)
    setTop(t)
    await s?.movePointer(t)
    await pause(600)
    say(`Now store the number: stack[${t}] = ${v}.`, 'good', ['push.store'], `stack[${t}] = ${v}`)
    setMemory((m) => m.map((x, i) => (i === t ? v : x)))
    await s?.drop(t)
    setValue(String(v + 10 > 999 ? 10 : v + 10))
    await pause(500)
    setActive([])
  })

  const pop = () => run(async () => {
    const s = scene.current
    say(`pop(): is anything inside? top is ${top}.`, 'info', ['pop.check'], `top is ${top}`)
    await pause(650)
    if (top === -1) {
      say('Stack underflow. top is -1, so there is nothing to take out.', 'bad', ['pop.empty'])
      finish('underflow')
      await s?.underflow()
      await pause(500)
      setActive([])
      return
    }
    const v = memory[top], t = top - 1
    say(`Read the top number: stack[${top}] is ${v}.`, 'info', ['pop.read'], `stack[${top}] is ${v}`)
    await s?.read(top)
    await pause(500)
    say(`Move top down to ${t}. The ${v} is still in the array, but the stack ignores it now.`, 'good', ['pop.move'], `top is now ${t}`)
    setTop(t)
    await Promise.all([s?.movePointer(t), s?.lift(top)])
    await pause(700)
    setActive([])
  })

  const peek = () => run(async () => {
    const s = scene.current
    say(`peek(): is anything inside? top is ${top}.`, 'info', ['peek.check'], `top is ${top}`)
    await pause(600)
    if (top === -1) {
      say('The stack is empty, so there is no top number to show.', 'bad', ['peek.empty'])
      await s?.underflow()
      await pause(400)
      setActive([])
      return
    }
    say(`The top number is ${memory[top]}. Peek only looks. Nothing moves.`, 'good', ['peek.read'], `stack[${top}] is ${memory[top]}`)
    await s?.peek()
    await pause(600)
    setActive([])
  })

  const pick = (i: number) => {
    if (i === top) { pop(); return }
    run(async () => {
      const above = top - i
      finish('middle')
      say(`You can't pull ${memory[i]} out from the side. Pop the ${above === 1 ? 'block' : `${above} blocks`} above it first.`, 'bad')
      await scene.current?.refuse(i)
    })
  }
  useEffect(() => { if (scene.current) scene.current.onPick = pick })

  const cells: Cell[] = memory.map((v, i) => ({
    value: v,
    state: i <= top ? 'live' : v === null ? 'empty' : 'old',
    marks: i === top ? [{ text: 'top', kind: 'gold' }] : [],
  }))

  return (
    <div className={styles.lab}>
      <div className={styles.bar}>
        <SizePicker value={size} min={MIN} max={MAX} disabled={busy} onChange={reset} />
        <Segment label="Speed" value={pace} options={PACES} onChange={setPace} />
        <button type="button" className={styles.quiet} disabled={busy} onClick={() => reset()}><Tx>Start over</Tx></button>
      </div>

      <Message tone={msg.tone} waiting={waiting} onNext={next}>{msg.text}</Message>
      <div className={styles.split}>
        <div className={styles.stageCol}>
          <div className={`${styles.stage} ${flat ? styles.stageFlat : ''}`}>
            <div ref={host} className={styles.canvas} />
            {flat && <p className={styles.flatNote}>This device can&apos;t show the 3D box. The array below shows every step.</p>}
            {!flat && <button type="button" className={styles.view} onClick={() => scene.current?.resetView()}><Tx>Reset view</Tx></button>}
          </div>
          <form className={styles.dock} onSubmit={(e) => { e.preventDefault(); push() }}>
            <input aria-label="Number to push" inputMode="numeric" maxLength={4} value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d-]/g, ''))} />
            <button type="submit" className={styles.primary} disabled={busy}>Push</button>
            <button type="button" className={styles.glassBtn} disabled={busy} onClick={pop}>Pop</button>
            <button type="button" className={styles.glassBtn} disabled={busy} onClick={peek}>Peek</button>
          </form>
        </div>
        <CodePanel topic="stack" size={size} active={active} note={note} />
      </div>

      <MemoryStrip name="stack" cells={cells} vars={<>top = <b>{top}</b>{top === -1 ? ' (empty)' : top === size - 1 ? ' (full)' : ''}</>} />
      <Missions items={MISSIONS} done={done} />
    </div>
  )
}
