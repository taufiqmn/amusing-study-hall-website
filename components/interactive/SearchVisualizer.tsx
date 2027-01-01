'use client'

import Say from './ds/Say'
import Tx from '@/components/ui/Tx'
import { useMemo, useState } from 'react'
import StepLab from './ds/StepLab'
import CodePanel from './ds/CodePanel'
import lab from './ds/Lab.module.css'
import { Segment } from './ds/LabParts'
import { SORTED_NUMS as TEN, items, searchSteps, type RowFrame } from './ds/basics'
import css from './Basics.module.css'

// SEARCH: linear against binary on the same sorted numbers.
// In lessons:  { "b": "interactive", "name": "search-visualizer", "props": {} }

const ROWS: Record<string, number[]> = { '7': [4, 18, 33, 47, 52, 74, 90], '10': TEN, '15': [3, 9, 14, 20, 26, 31, 38, 45, 52, 57, 63, 74, 81, 88, 95] }
type Kind = 'linear' | 'binary'
const make = (el: HTMLElement, theme: 'light' | 'dark') => import('./ds/RowScene').then(({ RowScene }) => new RowScene(el, theme))

export default function SearchVisualizer({ kind: first = 'binary' }: { kind?: Kind }) {
  const [kind, setKind] = useState<Kind>(first)
  const [typed, setTyped] = useState('74')
  const [target, setTarget] = useState(74)
  const [wrong, setWrong] = useState(false)
  const [started, setStarted] = useState(false)
  const [size, setSize] = useState('10')
  const NUMS = ROWS[size], row = useMemo(() => items(ROWS[size]), [size])
  const both = useMemo(() => ({ linear: searchSteps('linear', NUMS, target, row), binary: searchSteps('binary', NUMS, target, row) }), [target, row, NUMS])
  const looks = (k: Kind) => both[k][both[k].length - 1].count

  const go = (n: number) => { setTarget(n); setTyped(String(n)); setWrong(false); setStarted(true) }
  const submit = () => { const n = Number(typed); if (typed.trim() === '' || !Number.isInteger(n) || n < 0 || n > 99) setWrong(true); else go(n) }

  return (
    <>
      <p className={`${css.idea} only-en`}>Linear search looks at every number from the left. Binary search needs sorted numbers, jumps to the middle, and throws half of them away each time.</p>
      <p className={`${css.bn} only-bn`} lang="bn">Linear search বাম দিক থেকে একটা একটা করে দেখে। Binary search সাজানো লিস্টের মাঝখানে যায়, আর প্রতিবার অর্ধেক বাদ দিয়ে দেয়।</p>
      <StepLab<RowFrame>
        frames={both[kind]} start={started ? 'play' : 'wait'} make={make}
        controls={<>
          <Segment label="Numbers" value={size} options={Object.keys(ROWS).sort((a, b) => +a - +b).map((id) => ({ id, label: id }))} onChange={(n) => { setSize(n); setStarted(false) }} />
          <Segment label="Method" value={kind} options={[{ id: 'binary', label: 'Binary' }, { id: 'linear', label: 'Linear' }]} onChange={(k) => { setKind(k); setStarted(true) }} />
          <form className={css.ops} onSubmit={(e) => { e.preventDefault(); submit() }}>
            <label><Tx>Find</Tx><input value={typed} inputMode="numeric" aria-invalid={wrong} onChange={(e) => { setTyped(e.target.value); setWrong(false) }} /></label>
            <button type="submit" className={css.main}><Tx>Search</Tx></button>
            <button type="button" onClick={() => go(50)}><Tx>One that isn&apos;t there</Tx></button>
          </form>
          {wrong && <span role="alert" style={{ color: 'var(--bad)', fontWeight: 600 }}>Type a whole number from 0 to 99.</span>}
        </>}
        onPick={(i) => go(NUMS[i])}
        corner={(f) => <><b>{f.count}</b> <Say bn="বার দেখা">{f.count === 1 ? 'look' : 'looks'}</Say></>}
        code={(f) => <CodePanel topic={kind} size={target} nums={NUMS} active={f.tags} note={f.note} />}
        below={() => (
          <div className={lab.memory}>
            <p className={css.race}><span>To find {target}: linear needs <b>{looks('linear')}</b> {looks('linear') === 1 ? 'look' : 'looks'}, binary needs <b>{looks('binary')}</b>.</span><span>In a sorted list of 1,000,000 numbers, binary search never needs more than 20.</span></p>
          </div>
        )}
      />
    </>
  )
}
