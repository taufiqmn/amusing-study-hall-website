'use client'

import { useState, useSyncExternalStore } from 'react'
import RunBlock from './RunBlock'
import styles from './RunBlock.module.css'

// The same program in C and in Python. The choice is remembered for all lessons and tools.
const KEY = 'ash-pair'
const subs = new Set<() => void>()
let now: string | null = null
const get = () => { if (now === null) { try { now = localStorage.getItem(KEY) ?? 'c' } catch { now = 'c' } } return now }
const set = (l: string) => { now = l; try { localStorage.setItem(KEY, l) } catch {} subs.forEach((f) => f()) }

export default function CodePair({ c, python, out, stdin }: { c: string; python: string; out?: { c: string; python: string }; stdin?: string }) {
  const lang = useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, get, () => 'c') === 'python' ? 'python' : 'c'
  const [n, setN] = useState(0)
  return (
    <div className={styles.pair}>
      <div className={styles.pairTabs} role="group" aria-label="Language">{(['c', 'python'] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => { set(l); setN(n + 1) }}>{l === 'c' ? 'C' : 'Python'}</button>)}</div>
      <RunBlock key={lang} code={lang === 'c' ? c : python} lang={lang} out={out?.[lang]} stdin={stdin} />
    </div>
  )
}
