import { b, howMany, it, numbers, type It, type Next, type Sim, type ViewProps } from './engine'
import { Cube, T } from './parts'
import css from './Challenge.module.css'

const list = (a: It[]) => a.map((x) => x.v).join(', ')
const sorted = (a: It[]) => a.every((x, i) => !i || a[i - 1].v <= x.v)
const mess = (a: number[]) => a.reduce((n, x, i) => n + a.slice(i + 1).filter((y) => y < x).length, 0)
/** mixed enough to be interesting, short enough to finish */
const fresh = (n: number) => { let a = numbers(n); while (mess(a) < n - 1 || mess(a) > 2 * n - 2 || a.filter((y, i) => a.slice(0, i).some((x) => x > y)).length < Math.min(3, n - 2)) a = numbers(n); return a.map(it) }
const verdict = (a: It[]) => {
  const i = a.findIndex((x, k) => k && a[k - 1].v > x.v)
  return i < 0 ? b(`The numbers are in order: ${list(a)}.`, `সংখ্যাগুলো ঠিক ক্রমে: ${list(a)}।`) : b(`Not in order yet: ${a[i - 1].v} stands before ${a[i].v}. You ended with ${list(a)}.`, `এখনো ক্রমে নেই: ${a[i].v}-এর আগে ${a[i - 1].v} দাঁড়িয়ে। শেষে ছিল ${list(a)}।`)
}
const DONE: Next = { move: 'done', glow: ['done'], say: b('Every number is in its place. Press "I am finished".', 'সব সংখ্যা জায়গামতো। "আমার শেষ" চাপো।'), why: b('The row is already sorted. More moves only spoil it.', 'সারি সাজানো হয়ে গেছে। আর নাড়লে নষ্ট হবে।') }
const FINISH = [{ move: 'done', label: b('I am finished', 'আমার শেষ') }]
const early = (a: It[]) => (m: string) => (m === 'done' && !sorted(a) ? b('You stopped too early, the row was not sorted.', 'তুমি আগেই থেমে গেছ, সারি তখনো সাজানো হয়নি।') : null)
const two = (m: string) => m.split('>').map(Number) as [number, number]

/* ---------- bubble, selection, insertion: one row of bars ---------- */
type Row = { a: It[]; pass: number; j: number; n: number; over: boolean }
function RowView({ s, still }: ViewProps<Row>) {
  return <div className={css.bars}>{s.a.map((x, i) => <div key={i} className={css.barSlot} data-to={still ? undefined : i}><Cube item={x} from={still || s.over ? undefined : `${i}`} h={52 + x.v * 1.55} /><small>{i}</small></div>)}</div>
}
const SORT = { label: howMany, all: [4, 6, 8, 10], def: 6 }
const row = (n = 6) => ({ a: fresh(n), pass: 0, j: 0, n: 0, over: false })
const swapped = (a: It[], i: number, j: number) => { const c = [...a]; [c[i], c[j]] = [c[j], c[i]]; return c }
const norm = (m: string) => { if (m === 'done') return m; const [i, j] = two(m); return i < j ? m : `${j}>${i}` }
const swapSim = (o: Pick<Sim<Row>, 'id' | 'name' | 'goal' | 'next' | 'because'> & { after?: (s: Row, m: string) => Partial<Row> }): Sim<Row> => ({
  ...o, sizes: SORT, start: row, View: RowView, buttons: () => FINISH,
  ok: (s, m) => o.next(s)?.move === norm(m),
  apply: (s, m) => { if (m === 'done') return { ...s, over: true }; const [i, j] = two(m); return i === j ? null : { ...s, ...(o.after?.(s, norm(m)) ?? {}), a: swapped(s.a, i, j), n: s.n + 1 } },
  tell: (s, m) => { if (m === 'done') return b('You said it was finished.', 'তুমি বলেছ শেষ।'); const [i, j] = two(m); return b(`You swapped ${s.a[i].v} and ${s.a[j].v}.`, `তুমি ${s.a[i].v} আর ${s.a[j].v} অদলবদল করেছ।`) },
  because: (s, m) => early(s.a)(m) ?? o.because?.(s, m) ?? null,
  result: (s) => verdict(s.a),
})

const bubbleAt = (s: Row) => {
  let { pass, j } = s
  const n = s.a.length
  if (sorted(s.a)) return null
  for (let guard = 0; guard < 200; guard++) {
    while (j < n - 1 - pass) { if (s.a[j].v > s.a[j + 1].v) return { pass, j }; j++ }
    pass++; j = 0
    if (pass >= n - 1) pass = 0
  }
  return null
}
export const bubble = swapSim({
  id: 'bubble', name: b('Bubble sort', 'Bubble sort'),
  goal: () => b('Sort from small to big with bubble sort. Walk from the left, compare neighbours, and drag one onto the other to swap them when the left one is bigger.', 'Bubble sort দিয়ে ছোট থেকে বড় সাজাও। বাম দিক থেকে পাশাপাশি দুটো তুলনা করো। বামেরটা বড় হলে একটাকে অন্যটার উপর টেনে অদলবদল করো।'),
  next: (s) => { if (s.over) return null; const p = bubbleAt(s); if (!p) return DONE; const x = s.a[p.j].v, y = s.a[p.j + 1].v
    return { move: `${p.j}>${p.j + 1}`, glow: [`${p.j}`, `${p.j + 1}`], say: b(`Swap ${x} and ${y}.`, `${x} আর ${y} অদলবদল করো।`), why: b(`Walking from the left, ${x} and ${y} are the next neighbours in the wrong order: ${x} is bigger than ${y}.`, `বাম থেকে হাঁটলে ${x} আর ${y} হলো পরের ভুল জোড়া: ${x} বড়, ${y} ছোট।`) } },
  after: (s, m) => { const p = bubbleAt(s); return p && m === `${p.j}>${p.j + 1}` ? { pass: p.pass, j: p.j + 1 } : {} },
  because: (s, m) => { if (m === 'done') return null; const [i, j] = two(norm(m)), x = s.a[i].v, y = s.a[j].v
    return j - i > 1 ? b('Bubble sort only swaps neighbours, two places side by side.', 'Bubble sort শুধু পাশাপাশি দুটোকে অদলবদল করে।') : x < y ? b(`${x} is smaller than ${y}, so they were already right.`, `${x} ছোট, ${y} বড়, তাই ওরা আগে থেকেই ঠিক ছিল।`) : i < (bubbleAt(s)?.j ?? 0) ? b('This walk had already passed that pair. Finish the walk to the right first, then start again from the left.', 'এই পাকে ওই জোড়া পার হয়ে গেছে। আগে ডান পর্যন্ত হাঁটা শেষ করো, তারপর আবার বাম থেকে শুরু।') : b('That pair is wrong too, but another one comes before it on the walk from the left.', 'ওই জোড়াও ভুল ছিল, কিন্তু বাম থেকে হাঁটলে তার আগে আরেকটা আসে।') },
})
export const selection = swapSim({
  id: 'selection', name: b('Selection sort', 'Selection sort'),
  goal: () => b('Find the smallest number of the unsorted part and swap it to the front of that part. Then do the same with the rest.', 'যে অংশ সাজানো হয়নি, তার সবচেয়ে ছোট সংখ্যাটা খুঁজে ওই অংশের সামনে অদলবদল করে আনো। বাকি অংশে আবার একই কাজ।'),
  next: (s) => { if (s.over) return null; if (sorted(s.a)) return DONE
    for (let i = 0; i < s.a.length; i++) { let m = i; for (let k = i; k < s.a.length; k++) if (s.a[k].v < s.a[m].v) m = k
      if (m !== i) return { move: `${i}>${m}`, glow: [`${i}`, `${m}`], say: b(`Swap ${s.a[m].v} with ${s.a[i].v}.`, `${s.a[m].v} আর ${s.a[i].v} অদলবদল করো।`), why: b(`${i ? `Places 0 to ${i - 1} are finished. ` : ''}From index ${i} on, ${s.a[m].v} is the smallest, so it belongs at index ${i}.`, `${i ? `0 থেকে ${i - 1} নম্বর ঘর শেষ। ` : ''}${i} নম্বর ঘর থেকে সবচেয়ে ছোট হলো ${s.a[m].v}, তাই তার জায়গা ${i} নম্বরে।`) } }
    return DONE },
  because: (s, m) => { if (m === 'done') return null; const x = selection.next(s)!; if (x.move === 'done') return x.why; const [i, k] = two(x.move), [p, q] = two(norm(m)); return p < i ? b('You touched the part that was already finished.', 'তুমি শেষ হওয়া অংশে হাত দিয়েছ।') : p === i ? b(`${s.a[q].v} is not the smallest one left. ${s.a[k].v} is.`, `বাকিগুলোর মধ্যে সবচেয়ে ছোট ${s.a[q].v} নয়, ${s.a[k].v}।`) : null },
})
export const insertion: Sim<Row> = {
  id: 'insertion', name: b('Insertion sort', 'Insertion sort'), sizes: SORT, start: row, View: RowView, buttons: () => FINISH,
  goal: () => b('Like cards in your hand: go from the left, take the first number that is too small for its place, and drop it where it fits. The others slide to the right.', 'হাতের তাসের মতো: বাম থেকে যাও, প্রথম যে সংখ্যাটা তার জায়গার জন্য ছোট, সেটা নিয়ে ঠিক জায়গায় ফেলো। বাকিরা ডানে সরে যাবে।'),
  next: (s) => { if (s.over) return null; const k = s.a.findIndex((x, i) => i && x.v < s.a[i - 1].v); if (k < 0) return DONE; const p = s.a.findIndex((x) => x.v > s.a[k].v), v = s.a[k].v
    return { move: `${k}>${p}`, glow: [`${k}`, `${p}`], say: b(`Take ${v} and drop it on ${s.a[p].v}, at index ${p}.`, `${v} নিয়ে ${p} নম্বর ঘরে, ${s.a[p].v}-এর উপর ফেলো।`), why: b(`${v} is the first number smaller than its left neighbour. Its place is just before ${s.a[p].v}${p ? `, after ${s.a[p - 1].v}` : ', at the very front'}.`, `${v} হলো প্রথম সংখ্যা যেটা তার বামেরটার চেয়ে ছোট। তার জায়গা ${s.a[p].v}-এর ঠিক আগে${p ? `, ${s.a[p - 1].v}-এর পরে` : ', একদম সামনে'}।`) } },
  apply: (s, m) => { if (m === 'done') return { ...s, over: true }; const [k, p] = two(m); if (k === p) return null; const a = [...s.a]; a.splice(p, 0, ...a.splice(k, 1)); return { ...s, a, n: s.n + 1 } },
  tell: (s, m) => { if (m === 'done') return b('You said it was finished.', 'তুমি বলেছ শেষ।'); const [k, p] = two(m); return b(`You moved ${s.a[k].v} to index ${p}.`, `তুমি ${s.a[k].v}-কে ${p} নম্বর ঘরে নিয়েছ।`) },
  because: (s, m) => early(s.a)(m), result: (s) => verdict(s.a),
}

/* ---------- quick sort: smaller or bigger than the pivot ---------- */
type Quick = { segs: { items: It[]; fixed: boolean }[]; k: number; piv: It | null; small: It[]; big: It[]; rest: It[] }
const open = (segs: Quick['segs']): Quick => {
  segs = segs.map((g) => (g.items.length < 2 ? { ...g, fixed: true } : g))
  const k = segs.findIndex((g) => !g.fixed)
  if (k < 0) return { segs, k, piv: null, small: [], big: [], rest: [] }
  const items = segs[k].items
  return { segs, k, piv: items[items.length - 1], small: [], big: [], rest: items.slice(0, -1) }
}
export const quick: Sim<Quick> = {
  id: 'quick', name: b('Quick sort', 'Quick sort'),
  goal: () => b('The last number of the group is the pivot. Drag every other number to the smaller side or the bigger side. Then each side becomes a new group.', 'দলের শেষ সংখ্যাটা [pivot]। বাকি প্রতিটা সংখ্যা ছোটদের দিকে বা বড়দের দিকে টেনে নাও। তারপর দুই পাশ আবার নতুন দল।'),
  sizes: { ...SORT, all: [5, 7, 9, 11], def: 7 }, start: (n = 7) => open([{ items: fresh(n), fixed: false }]),
  next: (s) => { const x = s.rest[0], p = s.piv; if (!x || !p) return null; const lo = x.v < p.v
    return { move: `r:${x.id}>${lo ? 'small' : 'big'}`, glow: [`r:${x.id}`, lo ? 'small' : 'big'], say: b(`${x.v} goes to the ${lo ? 'smaller' : 'bigger'} side.`, `${x.v} যাবে ${lo ? 'ছোটদের' : 'বড়দের'} দিকে।`), why: b(`${x.v} is ${lo ? 'smaller' : 'bigger'} than the pivot ${p.v}.`, `[pivot] ${p.v}-এর চেয়ে ${x.v} ${lo ? 'ছোট' : 'বড়'}।`) } },
  ok: (s, m) => { const [f, to] = m.split('>'), x = s.rest.find((r) => `r:${r.id}` === f); return !!x && !!s.piv && to === (x.v < s.piv.v ? 'small' : 'big') },
  because: (s, m) => { const x = s.rest.find((r) => `r:${r.id}` === m.split('>')[0]); return x && s.piv ? b(`${x.v} is ${x.v < s.piv.v ? 'smaller' : 'bigger'} than the pivot ${s.piv.v}.`, `[pivot] ${s.piv.v}-এর চেয়ে ${x.v} ${x.v < s.piv.v ? 'ছোট' : 'বড়'}।`) : null },
  apply: (s, m) => {
    const [f, to] = m.split('>'), x = s.rest.find((r) => `r:${r.id}` === f)
    if (!x || (to !== 'small' && to !== 'big')) return null
    const n = { ...s, rest: s.rest.filter((r) => r !== x), small: to === 'small' ? [...s.small, x] : s.small, big: to === 'big' ? [...s.big, x] : s.big }
    if (n.rest.length) return n
    return open([...n.segs.slice(0, n.k), ...(n.small.length ? [{ items: n.small, fixed: false }] : []), { items: [n.piv!], fixed: true }, ...(n.big.length ? [{ items: n.big, fixed: false }] : []), ...n.segs.slice(n.k + 1)])
  },
  tell: (s, m) => { const [f, to] = m.split('>'), x = s.rest.find((r) => `r:${r.id}` === f); return b(`You sent ${x?.v} to the ${to === 'small' ? 'smaller' : 'bigger'} side.`, `তুমি ${x?.v}-কে ${to === 'small' ? 'ছোটদের' : 'বড়দের'} দিকে পাঠিয়েছ।`) },
  result: (s) => verdict(s.segs.flatMap((g) => g.items)),
  View: ({ s, still }) => (
    <div className={css.quick}>
      <div className={css.segs}>{s.segs.map((g, i) => <div key={i} data-now={i === s.k || undefined} data-fixed={g.fixed || undefined}>{i === s.k ? <span>?</span> : g.items.map((x) => <Cube key={x.id} item={x} small done={g.fixed} />)}</div>)}</div>
      {s.piv && <>
        <div className={css.hand}>{s.rest.map((x) => <Cube key={x.id} item={x} from={still ? undefined : `r:${x.id}`} />)}</div>
        <div className={css.zones}>
          <div className={css.zone} data-to={still ? undefined : 'small'}><T en="Smaller" bn="ছোট" />{s.small.map((x) => <Cube key={x.id} item={x} />)}</div>
          <div className={css.pivot}><T en="pivot" bn="[pivot]" /><Cube item={s.piv} gold /></div>
          <div className={css.zone} data-to={still ? undefined : 'big'}><T en="Bigger" bn="বড়" />{s.big.map((x) => <Cube key={x.id} item={x} />)}</div>
        </div></>}
    </div>),
}

/* ---------- merge sort: always take the smaller front number ---------- */
type Merge = { a: It[]; plan: [number, number, number][]; at: number; L: It[]; R: It[]; out: It[] }
const plan = (lo: number, hi: number): Merge['plan'] => { if (lo >= hi) return []; const m = Math.floor((lo + hi) / 2); return [...plan(lo, m), ...plan(m + 1, hi), [lo, m, hi]] }
const load = (a: It[], p: Merge['plan'], at: number): Merge => { const j = p[at]; return { a, plan: p, at, L: j ? a.slice(j[0], j[1] + 1) : [], R: j ? a.slice(j[1] + 1, j[2] + 1) : [], out: [] } }
export const merge: Sim<Merge> = {
  id: 'merge', name: b('Merge sort', 'Merge sort'),
  goal: () => b('Two sorted rows become one. Look only at the two front numbers and drag the smaller one down. When one row is empty, the rest follows by itself.', 'দুটো সাজানো সারি মিলে একটা হবে। শুধু সামনের দুটো সংখ্যা দেখো, ছোটটা নিচে টেনে আনো। এক সারি খালি হলে বাকিটা নিজেই নেমে আসবে।'),
  sizes: SORT, start: (n = 6) => load(fresh(n), plan(0, n - 1), 0),
  next: (s) => { const x = s.L[0], y = s.R[0]; if (!x || !y) return null; const left = x.v <= y.v, w = left ? x : y, o = left ? y : x
    return { move: `${left ? 'L' : 'R'}>out`, glow: [left ? 'L' : 'R', 'out'], say: b(`Take ${w.v}.`, `${w.v} নাও।`), why: b(`The front numbers are ${x.v} and ${y.v}. ${w.v} is smaller than ${o.v}.`, `সামনের দুটো হলো ${x.v} আর ${y.v}। ${o.v}-এর চেয়ে ${w.v} ছোট।`) } },
  apply: (s, m) => {
    if (!s.plan[s.at] || (m !== 'L>out' && m !== 'R>out')) return null
    const L = [...s.L], R = [...s.R], out = [...s.out, (m[0] === 'L' ? L : R).shift()!]
    if (L.length && R.length) return { ...s, L, R, out }
    const a = [...s.a]; [...out, ...L, ...R].forEach((x, i) => { a[s.plan[s.at][0] + i] = x })
    return load(a, s.plan, s.at + 1)
  },
  tell: (s, m) => b(`You took ${(m[0] === 'L' ? s.L : s.R)[0]?.v}.`, `তুমি ${(m[0] === 'L' ? s.L : s.R)[0]?.v} নিয়েছ।`),
  result: (s) => verdict(s.a),
  View: ({ s, still }) => { const j = s.plan[s.at]; return (
    <div className={css.quick}>
      <div className={css.segs}>{s.a.map((x, i) => <div key={i} data-now={(j && i >= j[0] && i <= j[2]) || undefined} data-fixed={!j || undefined}>{j && i >= j[0] && i <= j[2] ? <span>·</span> : <Cube item={x} small done={!j} />}</div>)}</div>
      {j && <><div className={css.zones}>{(['L', 'R'] as const).map((k) => <div key={k} className={css.lane}>{s[k].map((x, i) => <Cube key={x.id} item={x} from={!still && !i ? k : undefined} dim={i > 0} />)}</div>)}</div>
        <div className={css.zone} data-to={still ? undefined : 'out'}><T en="One sorted row" bn="একটা সাজানো সারি" />{s.out.map((x) => <Cube key={x.id} item={x} done />)}</div></>}
    </div>) },
}
