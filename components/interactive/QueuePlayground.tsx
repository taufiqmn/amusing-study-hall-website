'use client'

import { sfx } from '@/lib/sfx'
import Tx from '@/components/ui/Tx'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/theme-context'
import type { QueueScene } from './ds/QueueScene'
import type { RingScene } from './ds/RingScene'
import CodePanel from './ds/CodePanel'
import { MemoryStrip, Message, Missions, PACES, Segment, SizePicker, type Cell, type Tone } from './ds/LabParts'
import { paceSpeed, useStepper } from './ds/useStepper'
import styles from './ds/Lab.module.css'

// QUEUE PLAYGROUND: a straight glass tube or a glass ring, same rules, same code panel.
// Works in lessons too:  { "b": "interactive", "name": "queue-playground", "props": { "defaultMode": "ring" } }

type Mode = 'line' | 'ring'
const MIN = 4, MAX = 8
const MISSIONS: Record<Mode, { id: string; text: string }[]> = {
  line: [
    { id: 'wasted', text: 'Fill it, remove one, then add one more' },
    { id: 'middle', text: 'Click a block that is not at the front' },
    { id: 'underflow', text: 'Dequeue when nothing is left' },
  ],
  ring: [
    { id: 'wrap', text: 'Make rear go from the last index back to 0' },
    { id: 'overflow', text: 'Fill every place in the ring' },
    { id: 'underflow', text: 'Dequeue when nothing is left' },
  ],
}
const clampSize = (n: number) => Math.max(MIN, Math.min(MAX, Math.round(n) || 6))
const blank = (n: number): (number | null)[] => Array(n).fill(null)

export default function QueuePlayground({ defaultSize = 6, defaultMode = 'line', only = false }: { defaultSize?: number; defaultMode?: Mode; only?: boolean }) {
  const { theme } = useTheme()
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<QueueScene | RingScene | null>(null)
  const [flat, setFlat] = useState(false)

  const [mode, setMode] = useState<Mode>(defaultMode)
  const [size, setSize] = useState(() => clampSize(defaultSize))
  const [memory, setMemory] = useState<(number | null)[]>(() => blank(clampSize(defaultSize)))
  const [front, setFront] = useState(-1)
  const [rear, setRear] = useState(-1)
  const [value, setValue] = useState('10')
  const [active, setActive] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState<{ text: string; tone: Tone }>({ text: 'Type a number and press Enqueue. It joins at the rear.', tone: 'info' })
  const [done, setDone] = useState<string[]>([])
  const { pace, setPace, busy, waiting, next, pause, run } = useStepper()

  const ring = mode === 'ring'
  const count = front === -1 ? 0 : ring ? ((rear - front + size) % size) + 1 : rear - front + 1
  const isLive = (i: number) => front !== -1 && (ring ? (i - front + size) % size < count : i >= front && i <= rear)

  const live = useRef({ size, theme, pace })
  useEffect(() => { live.current = { size, theme, pace } })

  // the straight tube and the ring use different cameras, so each mode gets its own scene
  useEffect(() => {
    let gone = false
    const load = mode === 'ring'
      ? import('./ds/RingScene').then(({ RingScene }) => (el: HTMLElement) => new RingScene(el, live.current.theme, live.current.size))
      : import('./ds/QueueScene').then(({ QueueScene }) => (el: HTMLElement) => new QueueScene(el, live.current.theme, live.current.size, false))
    load.then((make) => {
      if (gone || !host.current) return
      try {
        const s = make(host.current)
        s.setSpeed(paceSpeed(live.current.pace))
        scene.current = s
      } catch (e) { console.warn('3D view unavailable', e); setFlat(true) }
    }).catch(() => setFlat(true))
    return () => { gone = true; scene.current?.dispose(); scene.current = null }
  }, [mode])

  useEffect(() => { scene.current?.setTheme(theme) }, [theme])
  useEffect(() => { scene.current?.setSpeed(paceSpeed(pace)) }, [pace])

  const say = (text: string, tone: Tone = 'info', tags: string[] = [], value = '') => { setMsg({ text, tone }); setActive(tags); setNote(value); sfx(tone === 'bad' ? 'wrong' : tags.some((x) => /store|pop.move|deq.(move|reset)/.test(x)) ? 'drop' : 'tick', 3) }
  const finish = (id: string) => setDone((d) => (d.includes(id) ? d : [...d, id]))

  const clear = (n: number, m: Mode) => {
    setSize(n); setMemory(blank(n)); setFront(-1); setRear(-1); setValue('10')
    say(m === 'ring' ? `New ring with ${n} places. After index ${n - 1} comes index 0 again.` : `New queue with ${n} places. In at the right, out at the left.`)
  }
  const reset = (n = size) => { clear(n, mode); const s = scene.current; if (s) { if ('movePointer' in s && ring) (s as RingScene).build(n); else (s as QueueScene).build(n, false, blank(n), -1, -1) } }
  const switchMode = (m: Mode) => { if (m === mode) return; clear(size, m); setDone([]); setMode(m) }

  // the newest numbers, for the demo that runs many operations in a row
  const box = useRef({ memory, front, rear })
  useEffect(() => { box.current = { memory, front, rear } })
  const settle = () => new Promise((r) => setTimeout(r, 30))

  const addOne = async (raw: string) => {
    const { front, rear } = box.current
    const count = front === -1 ? 0 : ring ? ((rear - front + size) % size) + 1 : rear - front + 1
    const v = parseInt(raw, 10)
    if (Number.isNaN(v)) { say('Type a whole number first, for example 10.', 'bad'); return }
    const s = scene.current
    const nextRear = ring ? (rear + 1) % size : rear + 1
    const full = ring ? nextRear === front : rear === size - 1
    say(ring
      ? `enqueue(${v}): the place after rear is index ${nextRear}. Is front already there?`
      : `enqueue(${v}): is there room? rear is ${rear}, the last index is ${size - 1}.`, 'info', ['enq.check'], `front ${front}, rear ${rear}`)
    await s?.carry(v)
    await pause(700)
    if (full) {
      const free = size - count
      if (!ring && free > 0) finish('wasted')
      if (ring) finish('overflow')
      say(!ring && free > 0
        ? `Queue overflow, even though ${free} ${free === 1 ? 'place is' : 'places are'} free on the left. rear can't go back. Switch to Ring to fix this.`
        : `Queue overflow. Every place is taken, so ${v} can't join.`, 'bad', ['enq.full'])
      await s?.overflow()
      await pause(600)
      setActive([])
      return
    }
    if (front === -1) {
      say('First number in, so front moves to 0.', 'info', ['enq.first'], 'front is now 0')
      setFront(0)
      await s?.movePointer('front', 0)
      await pause(450)
    }
    const wrapped = ring && rear === size - 1
    if (wrapped) finish('wrap')
    say(wrapped ? `rear wraps around: (${rear} + 1) % ${size} = 0. The free place is used again.` : `Move rear: ${rear} becomes ${nextRear}.`, wrapped ? 'good' : 'info', ['enq.move'], `rear is now ${nextRear}`)
    setRear(nextRear)
    await s?.movePointer('rear', nextRear)
    await pause(500)
    say(`Store the number: queue[${nextRear}] = ${v}.`, 'good', ['enq.store'], `queue[${nextRear}] = ${v}`)
    setMemory((m) => m.map((x, i) => (i === nextRear ? v : x)))
    await s?.enter(nextRear)
    setValue(String(v + 10 > 999 ? 10 : v + 10))
    await pause(400)
    setActive([])
    await settle()
  }

  const takeOne = async () => {
    const { memory, front, rear } = box.current
    const s = scene.current
    say(`dequeue(): is anyone waiting? front is ${front}.`, 'info', ['deq.check'], `front is ${front}`)
    await pause(600)
    if (front === -1) {
      say('Queue underflow. front is -1, so nobody is waiting.', 'bad', ['deq.empty'])
      finish('underflow')
      await s?.underflow()
      await pause(500)
      setActive([])
      return
    }
    const at = front, v = memory[at]
    say(`${v} came first, so ${v} leaves first.`, 'info', ['deq.read'], `queue[${at}] is ${v}`)
    await s?.read(at)
    await pause(450)
    if (front === rear) {
      say(`${v} was the last one. front and rear both go back to -1.`, 'good', ['deq.reset'])
      setFront(-1); setRear(-1)
      await Promise.all([s?.leave(at), s?.movePointer('front', -1), s?.movePointer('rear', -1)])
    } else {
      const nf = ring ? (front + 1) % size : front + 1
      say(ring && front === size - 1 ? `front wraps around: (${front} + 1) % ${size} = 0.` : `Move front: ${front} becomes ${nf}. Next in line is ${memory[nf]}.`, 'good', ['deq.move'], `front is now ${nf}`)
      setFront(nf)
      await Promise.all([s?.leave(at), s?.movePointer('front', nf)])
    }
    await pause(500)
    setActive([])
    await settle()
  }
  const enqueue = () => run(() => addOne(value))
  const dequeue = () => run(takeOne)

  /** the whole idea in one go: fill it, free two places, use them again */
  const demo = () => run(async () => {
    reset()
    await settle(); await pause(500)
    let v = 10
    for (let i = 0; i < size; i++, v += 10) await addOne(String(v))
    await takeOne(); await takeOne()
    await addOne(String(v)); await addOne(String(v + 10))
    say(`The first two places were used again. A straight queue of size ${size} would have been stuck.`, 'good')
  })

  const pick = (i: number) => {
    if (i === front) { dequeue(); return }
    run(async () => {
      finish('middle')
      say(`${memory[i]} has to wait. Only the front, ${memory[front]}, can leave now.`, 'bad')
      await scene.current?.refuse(i)
    })
  }
  useEffect(() => { if (scene.current) scene.current.onPick = pick })

  const cells: Cell[] = memory.map((v, i) => ({
    value: v,
    state: isLive(i) ? 'live' : v === null ? 'empty' : 'old',
    marks: [
      ...(i === front ? [{ text: 'front', kind: 'green' as const }] : []),
      ...(i === rear ? [{ text: 'rear', kind: 'gold' as const }] : []),
    ],
  }))

  return (
    <div className={styles.lab}>
      <div className={styles.bar}>
        {!only && <Segment label="Shape" value={mode} disabled={busy} options={[{ id: 'line', label: 'Straight' }, { id: 'ring', label: 'Ring' }]} onChange={switchMode} />}
        <SizePicker value={size} min={MIN} max={MAX} disabled={busy} onChange={reset} />
        <Segment label="Speed" value={pace} options={PACES} onChange={setPace} />
        {ring && <button type="button" className={styles.quiet} disabled={busy} onClick={demo}><Tx>Show me the whole idea</Tx></button>}
        <button type="button" className={styles.quiet} style={ring ? { marginLeft: 0 } : undefined} disabled={busy} onClick={() => reset()}><Tx>Start over</Tx></button>
      </div>

      <Message tone={msg.tone} waiting={waiting} onNext={next}>{msg.text}</Message>
      <div className={styles.split}>
        <div className={styles.stageCol}>
          <div className={`${styles.stage} ${flat ? styles.stageFlat : ''}`}>
            <div ref={host} className={styles.canvas} />
            {flat && <p className={styles.flatNote}>This device can&apos;t show the 3D view. The array below shows every step.</p>}
            {!flat && <button type="button" className={styles.view} onClick={() => scene.current?.resetView()}><Tx>Reset view</Tx></button>}
          </div>
          <form className={styles.dock} onSubmit={(e) => { e.preventDefault(); enqueue() }}>
            <input aria-label="Number to add" inputMode="numeric" maxLength={4} value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d-]/g, ''))} />
            <button type="submit" className={styles.primary} disabled={busy}>Enqueue</button>
            <button type="button" className={styles.glassBtn} disabled={busy} onClick={dequeue}>Dequeue</button>
          </form>
        </div>
        <CodePanel topic={ring ? 'circular' : 'queue'} size={size} active={active} note={note} />
      </div>

      <MemoryStrip name="queue" cells={cells} vars={<>front = <b>{front}</b>, rear = <b>{rear}</b>{count === 0 ? ' (empty)' : `, ${count} waiting`}</>} />
      <Missions items={MISSIONS[mode]} done={done} />
    </div>
  )
}
