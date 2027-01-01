import type { ComponentType } from 'react'
import type { L } from '@/lib/lang'

// "Try it yourself". A Sim is a small world with rules:
//   start()     a new random task
//   next(s)     the right move from THIS board, whatever happened before (null = finished)
//   apply(s,m)  what really happens when somebody does m, right or wrong (null = impossible)
// So a wrong move is allowed to spoil the result, and the review can name it and explain it.
//
// Boards talk in attributes: data-from="x" can be dragged, data-to="y" takes it, and that
// is the move "x>y". data-press="m" is a button for the move m. data-key names a piece, so
// it can glide to its new place.

export type Move = string
export type Next = { move: Move; say: L; why: L; glow?: string[]; /** line of the plan (plans.ts) */ line?: number }
export type ViewProps<S> = { s: S; guide: boolean; still?: boolean }
export type Sim<S> = {
  id: string
  name: L
  goal: (s: S) => L
  /** sizes the student can choose; start() gets the chosen one */
  sizes?: { label: L; all: number[]; def: number; names?: L[] }
  start: (size?: number) => S
  /** the report shows the board after the wrong move, not before it */
  showAfter?: boolean
  next: (s: S) => Next | null
  /** default: the move equals next().move. 'free' moves are allowed and not counted */
  ok?: (s: S, m: Move) => boolean | 'free'
  apply: (s: S, m: Move) => S | null
  tell: (s: S, m: Move) => L
  /** a sharper reason for one wrong move */
  because?: (s: S, m: Move) => L | null
  /** the last line of the report */
  result?: (s: S) => L
  buttons?: (s: S) => { move: Move; label: L }[]
  View: ComponentType<ViewProps<S>>
}
export type Entry<S> = { s: S; move: Move; ok: boolean; next: Next | null; /** done by the Skip button */ skip?: boolean }

export const isOk = <S,>(sim: Sim<S>, s: S, m: Move) => (sim.ok ? sim.ok(s, m) : sim.next(s)?.move === m)

/** moves that were still needed when somebody stopped early */
export function missing<S>(sim: Sim<S>, s: S): number {
  let n = 0
  for (let i = 0; i < 700; i++) {
    const x = sim.next(s)
    if (!x || x.move === 'done') return n
    const y = sim.apply(s, x.move)
    if (!y) return n
    s = y; n++
  }
  return n
}
export const percent = (right: number, wrong: number, left: number) => (right + wrong + left ? Math.round((right / (right + wrong + left)) * 100) : 0)

export const b = (en: string, bn: string): L => ({ en, bn })
export const int = (a: number, z: number) => a + Math.floor(Math.random() * (z - a + 1))
export const pick = <T,>(a: readonly T[]) => a[int(0, a.length - 1)]
export const places: L = { en: 'Places', bn: 'ঘর' }, howMany: L = { en: 'Numbers', bn: 'সংখ্যা' }
export const levels = { label: { en: 'Level', bn: 'লেভেল' }, all: [1, 2, 3], def: 1, names: [{ en: 'Short', bn: 'ছোট' }, { en: 'Medium', bn: 'মাঝারি' }, { en: 'Long', bn: 'বড়' }] as L[] }
export type It = { id: number; v: number }
let id = 1
export const it = (v: number): It => ({ id: id++, v })
export const numbers = (n: number, lo = 5, hi = 95) => { const s = new Set<number>(); while (s.size < n) s.add(int(lo, hi)); return [...s] }
