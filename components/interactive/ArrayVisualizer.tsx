'use client'

import Say from './ds/Say'
import Tx from '@/components/ui/Tx'
import { useState } from 'react'
import StepLab from './ds/StepLab'
import CodePanel from './ds/CodePanel'
import { MemoryStrip, SizePicker } from './ds/LabParts'
import { ARRAY_NUMS, arrayOp, freshRow, type ArrayOp, type RowFrame } from './ds/basics'
import css from './Basics.module.css'

// ARRAY: a glass tray with 8 places. Insert, delete, search and reverse, one move at a time.
// In lessons:  { "b": "interactive", "name": "array-visualizer", "props": {} }

const MANY = [10, 20, 30, 40, 50, 60, 70]
const make = (el: HTMLElement, theme: 'light' | 'dark') => import('./ds/RowScene').then(({ RowScene }) => new RowScene(el, theme))
const whole = (s: string) => { const n = Number(s); return s.trim() !== '' && Number.isInteger(n) ? n : NaN }

export default function ArrayVisualizer() {
  const [SIZE, setSize] = useState(8)
  const [frames, setFrames] = useState<RowFrame[]>(() => [freshRow(ARRAY_NUMS, 8)])
  const reset = (n = SIZE) => { const a = MANY.slice(0, n - 3); setSize(n); setFrames([freshRow(a, n)]); setNums(a) }
  const [value, setValue] = useState('25')
  const [index, setIndex] = useState('2')
  const now = frames[frames.length - 1]
  const [nums, setNums] = useState(ARRAY_NUMS)

  const complain = (say: string) => setFrames([{ ...now, tags: [''], say, note: '', kind: 'bad', tone: {}, lens: [], marks: [], held: null }])
  const run = (op: ArrayOp) => {
    const v = whole(value), i = whole(index)
    if ((op === 'insert' || op === 'search') && !(v >= -99 && v <= 999)) return complain('Type a whole number first, from -99 to 999.')
    if (op === 'insert' && !(i >= 0 && i <= now.n) && now.n < SIZE) return complain(`Index must be from 0 to ${now.n}. An array has no gaps.`)
    if (op === 'delete' && now.n === 0) return complain('The array is empty. There is nothing to delete.')
    if (op === 'delete' && !(i >= 0 && i < now.n)) return complain(`Index must be from 0 to ${now.n - 1}.`)
    if (op === 'reverse' && now.n < 2) return complain('Add at least two numbers first.')
    const clean = { ...now, tone: {}, marks: [], lens: [] }
    setNums(now.mem.slice(0, now.n) as number[])
    setFrames(arrayOp(op, clean, v, i))
  }

  return (
    <>
      <p className={`${css.idea} only-en`}>An array is a row of places next to each other. Reading any place is instant, but adding or removing in the middle means everyone after it has to move.</p>
      <p className={`${css.bn} only-bn`} lang="bn">Array হলো পাশাপাশি সাজানো কয়েকটা ঘর। যেকোনো ঘর সাথে সাথে পড়া যায়, কিন্তু মাঝখানে কিছু ঢোকাতে বা মুছতে গেলে পরের সবাইকে সরতে হয়।</p>
      <StepLab
        frames={frames} start={frames.length > 1 ? 'play' : 'wait'} make={make}
        controls={<>
          <SizePicker value={SIZE} min={5} max={10} onChange={reset} />
          <form className={css.ops} onSubmit={(e) => { e.preventDefault(); run('insert') }}>
            <label><Tx>Value</Tx><input value={value} inputMode="numeric" onChange={(e) => setValue(e.target.value)} /></label>
            <label><Tx>Index</Tx><input value={index} inputMode="numeric" onChange={(e) => setIndex(e.target.value)} /></label>
            <button type="submit" className={css.main}><Tx>Insert</Tx></button>
            <button type="button" onClick={() => run('delete')}><Tx>Delete</Tx></button>
            <button type="button" onClick={() => run('search')}><Tx>Search</Tx></button>
            <button type="button" onClick={() => run('reverse')}><Tx>Reverse</Tx></button>
            <button type="button" onClick={() => reset()}><Tx>Start over</Tx></button>
          </form></>
        }
        corner={(f) => <><b>{f.n}</b> <Say bn={`টা ঘর ভরা, মোট ${SIZE}`}>{`of ${SIZE} places used`}</Say></>}
        code={(f) => <CodePanel topic="array" size={SIZE} nums={nums.length > 2 ? nums : undefined} active={f.tags} note={f.note} />}
        below={(f) => <MemoryStrip name="a" vars={<>n = {f.n}</>} cells={f.mem.map((v, i) => ({ value: v, state: v === null ? 'empty' : i < f.n || f.lens.includes(i) ? 'live' : 'old', marks: f.marks.filter((m) => m[1] === i).map(([text]) => ({ text, kind: text === 'index' || text === 'left' ? 'gold' as const : 'green' as const })) }))} />}
      />
    </>
  )
}
