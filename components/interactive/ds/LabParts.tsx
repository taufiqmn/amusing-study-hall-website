'use client'

import Say from '@/components/interactive/ds/Say'
import Tx from '@/components/ui/Tx'
import type { ReactNode } from 'react'
import type { Pace } from './useStepper'
import styles from './Lab.module.css'

export type Tone = 'info' | 'good' | 'bad'

export function Segment<T extends string>({ label, value, options, onChange, disabled }: {
  label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; disabled?: boolean
}) {
  return (
    <div className={styles.field}>
      <span><Tx>{label}</Tx></span>
      <div className={styles.seg} role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} type="button" disabled={disabled} aria-pressed={value === o.id} className={value === o.id ? styles.segOn : ''} onClick={() => onChange(o.id)}><Tx>{o.label}</Tx></button>
        ))}
      </div>
    </div>
  )
}

export const PACES: { id: Pace; label: string }[] = [
  { id: 'slow', label: 'Slow' }, { id: 'normal', label: 'Normal' }, { id: 'fast', label: 'Fast' }, { id: 'step', label: 'Step by step' },
]

export function SizePicker({ value, min, max, onChange, disabled }: { value: number; min: number; max: number; onChange: (n: number) => void; disabled?: boolean }) {
  return (
    <div className={styles.field}>
      <span><Tx>Size</Tx></span>
      <div className={styles.sizer}>
        <button type="button" aria-label="Smaller" disabled={disabled || value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output>{value}</output>
        <button type="button" aria-label="Bigger" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  )
}

export function Missions({ items, done }: { items: { id: string; text: string }[]; done: string[] }) {
  return (
    <ul className={styles.missions} aria-label="Things to try">
      {items.map((m) => {
        const ok = done.includes(m.id)
        return (
          <li key={m.id} className={ok ? styles.missionDone : ''}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" />{ok && <path d="M6 10.4l2.7 2.7L14.2 7.4" />}</svg>
            <span><Tx>{m.text}</Tx>{ok && <span className={styles.sr}> (done)</span>}</span>
          </li>
        )
      })}
    </ul>
  )
}

export type Cell = { value: number | null; state: 'live' | 'old' | 'empty'; marks: { text: string; kind: 'gold' | 'green' }[] }

/** the same array, drawn flat: the source of truth behind the 3D view */
export function MemoryStrip({ name, cells, vars }: { name: string; cells: Cell[]; vars: ReactNode }) {
  return (
    <div className={styles.memory}>
      <p className={styles.memTitle}><Tx>What the array looks like in memory</Tx></p>
      <div className={styles.memRow}>
        {cells.map((c, i) => (
          <div key={i} className={styles.cellWrap}>
            <div className={`${styles.cell} ${styles[c.state]}`} title={c.state === 'old' ? 'Old value: still here, but ignored' : undefined}>{c.value ?? ''}</div>
            <span className={styles.cellIdx}>{name}[{i}]</span>
            <span className={styles.marks}>{c.marks.map((m) => <b key={m.text} className={m.kind === 'gold' ? styles.markGold : styles.markGreen}>{m.text}</b>)}</span>
          </div>
        ))}
      </div>
      <p className={styles.vars}>{vars}</p>
    </div>
  )
}

export function Message({ tone, children, waiting, onNext }: { tone: Tone; children: ReactNode; waiting: boolean; onNext: () => void }) {
  return (
    <div className={`${styles.msg} ${tone === 'bad' ? styles.msgBad : tone === 'good' ? styles.msgGood : ''}`}>
      <p role="status">{typeof children === 'string' ? <Say>{children}</Say> : children}</p>
      {waiting && <button type="button" className={styles.next} onClick={onNext} autoFocus><Tx>Next step</Tx></button>}
    </div>
  )
}
