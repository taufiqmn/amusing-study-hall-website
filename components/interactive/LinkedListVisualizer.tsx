'use client'

import Say from './ds/Say'
import Tx from '@/components/ui/Tx'
import { useState } from 'react'
import StepLab from './ds/StepLab'
import CodePanel from './ds/CodePanel'
import lab from './ds/Lab.module.css'
import { SizePicker } from './ds/LabParts'
import { freshList, listOp, type ListFrame, type ListOp } from './ds/basics'
import css from './Basics.module.css'

// LINKED LIST: nodes joined by light. The code has a version without pointers,
// and one with real pointers for C and C++.
// In lessons:  { "b": "interactive", "name": "linkedlist-visualizer", "props": {} }

const MAX = 8, MANY = [10, 20, 30, 40, 50, 60, 70], START = MANY.slice(0, 3)
const make = (el: HTMLElement, theme: 'light' | 'dark') => import('./ds/ListScene').then(({ ListScene }) => new ListScene(el, theme))

export default function LinkedListVisualizer() {
  const [frames, setFrames] = useState<ListFrame[]>(() => [freshList(START)])
  const [size, setSize] = useState(3)
  const reset = (n = size) => { setSize(n); setFrames([freshList(MANY.slice(0, n))]) }
  const [value, setValue] = useState('5')
  const now = frames[frames.length - 1]

  const complain = (say: string) => setFrames([{ ...now, tags: [''], say, note: '', kind: 'bad', tone: {}, marks: [] }])
  const run = (op: ListOp) => {
    const v = Number(value)
    if (op !== 'reverse' && (value.trim() === '' || !Number.isInteger(v) || v < -99 || v > 999)) return complain('Type a whole number first, from -99 to 999.')
    if ((op === 'first' || op === 'last') && now.nodes.length >= MAX) return complain(`${MAX} nodes fill this screen. A real list could go on. Remove one first.`)
    if (op === 'reverse' && now.nodes.length < 2) return complain('Add at least two nodes first.')
    setFrames(listOp(op, { ...now, tone: {}, marks: [] }, v))
  }

  return (
    <>
      <p className={`${css.idea} only-en`}>Each node holds a value and the way to the next node. Nodes can lie anywhere in memory, so adding one at the front moves nobody. The price: to reach a node you must follow the links from the start.</p>
      <p className={`${css.bn} only-bn`} lang="bn">প্রতিটা node-এ একটা মান আর পরের node-এর ঠিকানা থাকে। তাই সামনে নতুন node বসাতে কাউকে সরাতে হয় না। তবে কোনো node খুঁজতে হলে শুরু থেকে একটা একটা করে যেতে হয়।</p>
      <StepLab
        frames={frames} start={frames.length > 1 ? 'play' : 'wait'} make={make}
        controls={<>
          <SizePicker value={size} min={2} max={7} onChange={reset} />
          <form className={css.ops} onSubmit={(e) => { e.preventDefault(); run('first') }}>
            <label><Tx>Value</Tx><input value={value} inputMode="numeric" onChange={(e) => setValue(e.target.value)} /></label>
            <button type="submit" className={css.main}><Tx>Add first</Tx></button>
            <button type="button" onClick={() => run('last')}><Tx>Add last</Tx></button>
            <button type="button" onClick={() => run('remove')}><Tx>Remove</Tx></button>
            <button type="button" onClick={() => run('search')}><Tx>Search</Tx></button>
            <button type="button" onClick={() => run('reverse')}><Tx>Reverse</Tx></button>
            <button type="button" onClick={() => reset()}><Tx>Start over</Tx></button>
          </form></>
        }
        corner={(f) => <><b>{f.nodes.length}</b> <Say bn="টা node">{f.nodes.length === 1 ? 'node' : 'nodes'}</Say></>}
        code={(f) => <CodePanel topic="list" size={5} active={f.tags} note={f.note} />}
        below={(f) => {
          const val = (id: number | null) => (id === null ? 'end' : f.nodes.find((n) => n.id === id)?.value)
          return (
            <div className={lab.memory}>
              <p className={lab.memTitle}><Tx>In the order they were made: each node knows only the next one</Tx></p>
              <div className={css.nodes}>
                {f.nodes.map((n) => <div key={n.id} className={css.nodeCell} data-on={f.marks.some((m) => m[1] === n.id) || undefined}><b>{n.value}</b><span>next: {val(f.next[n.id])}</span></div>)}
                {f.nodes.length === 0 && <p style={{ margin: 0 }}>No nodes yet.</p>}
              </div>
              <p className={lab.vars}>head = {val(f.head)}</p>
            </div>
          )
        }}
      />
    </>
  )
}
