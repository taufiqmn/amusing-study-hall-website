import { b, type Sim } from './engine'
import { T } from './parts'
import css from './Challenge.module.css'

// N QUEENS on a flat, always square board. The red lines show where each queen can move.
// Same board in "Watch and learn" (components/interactive/QueensVisualizer.tsx).

type Q = (number | null)[]
type Board = { n: number; q: Q; over: boolean }
export const attacks = (q: Q, r: number, c: number) => q.findIndex((k, i) => k !== null && i !== r && (k === c || Math.abs(k - c) === Math.abs(i - r)))
export const clash = (q: Q) => q.findIndex((c, r) => c !== null && attacks(q, r, c) >= 0)

/** a full board that keeps the queens already placed. It always continues with the row that has
 *  the fewest safe squares, so even 16 queens take no time. Gives up after many tries. */
const seen = new Map<string, Q | null>()
export function solve(start: Q): Q | null {
  const key = start.join(); if (seen.has(key)) return seen.get(key)!
  let left = 6000
  const go = (q: Q): Q | null => {
    if (left-- < 0) return null
    let row = -1, free: number[] = []
    for (let r = 0; r < q.length; r++) if (q[r] === null) { const f: number[] = []; for (let c = 0; c < q.length; c++) if (attacks(q, r, c) < 0) f.push(c); if (!f.length) return null; if (row < 0 || f.length < free.length) { row = r; free = f } }
    if (row < 0) return q
    for (const c of free) { const n = [...q]; n[row] = c; const s = go(n); if (s) return s }
    return null
  }
  const s = clash(start) < 0 ? go(start) : null
  if (seen.size > 400) seen.clear()
  seen.set(key, s); return s
}

/** where a queen can move, as lines on an n x n sheet */
const rays = (n: number, r: number, c: number): [number, number, number, number][] => {
  const x = c + 0.5, y = r + 0.5, a = Math.min(r, c), z = Math.min(n - 1 - r, n - 1 - c), d = Math.min(r, n - 1 - c), e = Math.min(n - 1 - r, c)
  return [[0.12, y, n - 0.12, y], [x, 0.12, x, n - 0.12], [x - a - 0.38, y - a - 0.38, x + z + 0.38, y + z + 0.38], [x + d + 0.38, y - d - 0.38, x - e - 0.38, y + e + 0.38]]
}
export function Lines({ q, from, strong }: { q: Q; /** only this queen's lines are bright */ from?: number | null; /** a line that hits a square: queen row, then row and column */ strong?: [number, number, number][] }) {
  const n = q.length
  return (
    <svg className={css.rays} viewBox={`0 0 ${n} ${n}`} aria-hidden="true" data-big={n > 8 || undefined}>
      {q.map((c, r) => c !== null && rays(n, r, c).map((l, i) => l[0] === l[2] && l[1] === l[3] ? null : <line key={`${r}-${i}`} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} data-new={r === from || undefined} />))}
      {strong?.map(([a, r, c]) => q[a] !== null && <line key={`s${a}-${r}-${c}`} x1={q[a]! + 0.5} y1={a + 0.5} x2={c + 0.5} y2={r + 0.5} data-hit />)}
    </svg>)
}
/** every pair of queens that can take each other */
export const fights = (q: Q) => q.flatMap((c, r) => q.flatMap((k, i) => (c !== null && k !== null && i > r && (k === c || Math.abs(k - c) === i - r) ? [[r, i, k] as [number, number, number]] : [])))

const cell = (m: string) => m.split('>')[1].split(',').map(Number) as [number, number]
export const queens: Sim<Board> = {
  id: 'n-queens', showAfter: true, name: b('N-Queens', 'N-Queens'),
  sizes: { label: b('Board', 'বোর্ড'), all: [4, 8, 16], def: 4, names: [b('Easy 4×4', 'সহজ 4×4'), b('Medium 8×8', 'মাঝারি 8×8'), b('Hard 16×16', 'কঠিন 16×16')] },
  goal: (s) => b(`Put ${s.n} queens on the ${s.n}×${s.n} board, one in each row. A queen moves straight and diagonally, as far as she likes. No queen may stand on another queen's line. Press a square, or drag the queen. Press a queen to take her back.`, `${s.n}×${s.n} বোর্ডে ${s.n}টা রানি বসাও, প্রতি সারিতে একটা। রানি সোজা আর কোনাকুনি যত দূর খুশি যায়। এক রানির দাগে আরেক রানি থাকতে পারবে না। ঘরে চাপো বা রানি টেনে আনো। তুলে নিতে রানির উপর চাপো।`),
  start: (n = 4) => ({ n, q: Array(n).fill(null), over: false }),
  next: (s) => {
    if (s.over) return null
    const bad = clash(s.q)
    if (bad < 0 && !s.q.includes(null)) return { move: 'done', glow: ['done'], say: b('All queens are safe. Press "I am finished".', 'সব রানি নিরাপদ। "আমার শেষ" চাপো।'), why: b('Every row has a queen and nobody stands on a red line.', 'প্রতি সারিতে রানি আছে, কেউ লাল দাগে নেই।') }
    const full = bad < 0 ? solve(s.q) : null
    if (full) { const r = s.q.indexOf(null), c = full[r]!; return { move: `q>${r},${c}`, glow: [`${r},${c}`], say: b(`Row ${r}: column ${c} has no red line, and the rest can still work out.`, `${r} নম্বর সারি: ${c} নম্বর কলামে লাল দাগ নেই, আর বাকিটাও মেলানো যাবে।`), why: b(`Row ${r}, column ${c} was a safe square.`, `${r} নম্বর সারির ${c} নম্বর কলাম নিরাপদ ঘর ছিল।`) } }
    const last = bad >= 0 ? bad : s.q.reduce<number>((a, c, i) => (c !== null ? i : a), 0)
    return { move: `${last}>bin`, glow: [`queen${last}`], say: bad >= 0 ? b(`The queen in row ${last} stands on a red line. Take her back.`, `${last} নম্বর সারির রানি লাল দাগে দাঁড়িয়ে। তুলে নাও।`) : b(`No queen is attacked, but the rest can't be finished from here. Take back the queen in row ${last} and try another place. This is backtracking.`, `কেউ আক্রমণে নেই, কিন্তু এখান থেকে বাকিটা মেলানো যাচ্ছে না। ${last} নম্বর সারির রানি তুলে অন্য জায়গায় চেষ্টা করো। এটাই [backtracking]।`), why: b('Going back one step is part of the method.', 'এক ধাপ ফিরে যাওয়া এই পদ্ধতিরই অংশ।') }
  },
  ok: (s, m) => (m.endsWith('bin') ? 'free' : m === 'done' ? !s.q.includes(null) && clash(s.q) < 0 : attacks(s.q, ...cell(m)) < 0),
  apply: (s, m) => { if (m === 'done') return { ...s, over: true }; const q = [...s.q]; if (m.endsWith('bin')) { q[Number(m.split('>')[0])] = null; return { ...s, q } } const [r, c] = cell(m); if (!(r >= 0 && c >= 0)) return null; q[r] = c; return { ...s, q } },
  tell: (s, m) => { if (m === 'done') return b('You said it was finished.', 'তুমি বলেছ শেষ।'); if (m.endsWith('bin')) return b('You took a queen back.', 'তুমি একটা রানি তুলে নিয়েছ।'); const [r, c] = cell(m); return b(`You put a queen on row ${r}, column ${c}.`, `তুমি ${r} নম্বর সারির ${c} নম্বর কলামে রানি বসিয়েছ।`) },
  because: (s, m) => { if (m === 'done') return s.q.includes(null) ? b('Some rows had no queen yet.', 'কিছু সারিতে তখনো রানি ছিল না।') : b('Two queens could still attack each other.', 'দুটো রানি তখনো একে অন্যকে মারতে পারত।'); if (m.endsWith('bin')) return null; const [r, c] = cell(m), a = attacks(s.q, r, c); if (a < 0) return null; const same = s.q[a] === c; return b(`A red line runs there: the queen in row ${a}, column ${s.q[a]} reaches that square ${same ? 'down the column' : 'on the diagonal'}.`, `ওখানে লাল দাগ আছে: ${a} নম্বর সারির ${s.q[a]} নম্বর কলামের রানি ${same ? 'কলাম বরাবর' : 'কোনাকুনি'} ওই ঘরে যেতে পারে।`) },
  result: (s) => { const k = s.q.filter((c, r) => c !== null && attacks(s.q, r, c) < 0).length; return b(`${k} of ${s.n} queens are safe.`, `${s.n}টার মধ্যে ${k}টা রানি নিরাপদ।`) },
  buttons: () => [{ move: 'done', label: b('I am finished', 'আমার শেষ') }],
  View: ({ s, guide, still }) => { const live = !still && !s.over, show = guide || !live
    return (
      <div className={css.chess}>
        <div className={css.square}>
          <div className={css.grid} style={{ gridTemplateColumns: `repeat(${s.n}, 1fr)`, gridTemplateRows: `repeat(${s.n}, 1fr)` }}>{s.q.map((qc, r) => Array.from({ length: s.n }, (_, c) => { const here = qc === c, a = show && attacks(s.q, r, c) >= 0
            return <button key={`${r},${c}`} type="button" data-dark={(r + c) % 2 || undefined} data-hit={(a && here) || undefined} data-red={(a && !here) || undefined} data-to={live ? `${r},${c}` : undefined} data-press={live ? (here ? `${r}>bin` : `q>${r},${c}`) : undefined} data-name={here ? `queen${r}` : `${r},${c}`} aria-label={`${r}, ${c}`} disabled={still}>{here && <Queen />}</button> }))}</div>
          {show && <Lines q={s.q} strong={fights(s.q)} />}
        </div>
        {!still && !s.over && <div className={css.tray}>{s.q.includes(null) && <><T en="Drag me" bn="আমাকে টানো" /><button type="button" className={css.queenBtn} data-from="q"><Queen /></button></>}</div>}
      </div>) },
}
export const QueenShape = () => <><path d="M10 38h28l2-19-8 7-3-13-5 11-5-11-3 13-8-7z" fill="#ffcf57" stroke="#8a5200" strokeWidth="2" strokeLinejoin="round" /><path d="M10 38h28v4H10z" fill="#f09a12" stroke="#8a5200" strokeWidth="2" strokeLinejoin="round" /><g fill="#fff3c4" stroke="#8a5200" strokeWidth="1.8"><circle cx="8" cy="17" r="3" /><circle cx="19" cy="11" r="3" /><circle cx="29" cy="11" r="3" /><circle cx="40" cy="17" r="3" /></g></>
export const Queen = () => <svg viewBox="0 0 48 48" aria-hidden="true"><QueenShape /></svg>
