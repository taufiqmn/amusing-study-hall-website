import { b, howMany, int, it, numbers, pick, type It, type Sim } from './engine'
import { T } from './parts'
import { Strip, Web, type Dot, type Tone, type Wire } from './web'

// Tree games: binary search tree, walking a tree, heap.

type N = { id: number; v: number; l: N | null; r: N | null }
let nid = 1
const node = (v: number): N => ({ id: nid++, v, l: null, r: null })
const add = (t: N | null, v: number): N => { if (!t) return node(v); return v < t.v ? { ...t, l: add(t.l, v) } : { ...t, r: add(t.r, v) } }
const flat = (t: N | null): N[] => (t ? [...flat(t.l), t, ...flat(t.r)] : [])
const high = (t: N | null): number => (t ? 1 + Math.max(high(t.l), high(t.r)) : 0)
const edit = (t: N | null, id: number, f: (n: N) => N | null): N | null => (!t ? null : t.id === id ? f(t) : { ...t, l: edit(t.l, id, f), r: edit(t.r, id, f) })
const least = (t: N): N => (t.l ? least(t.l) : t)
/** a tree that is not a stick: 6 to 8 numbers, at most 4 floors */
const tree = (n: number, tall = 4): N => { for (;;) { const t = numbers(n, 10, 95).reduce<N | null>(add, null)!; if (high(t) <= tall && t.l && t.r) return t } }
const ordered = (t: N | null) => flat(t).every((x, i, a) => !i || a[i - 1].v <= x.v)
const say = (t: N | null) => flat(t).map((x) => x.v).join(', ')

/** places on the sheet: sideways by order, down by floor */
function lay(t: N | null, o: (n: N) => Partial<Dot>): { dots: Dot[]; wires: Wire[]; h: number; at: Map<number, [number, number]> } {
  const dots: Dot[] = [], wires: Wire[] = [], at = new Map<number, [number, number]>()
  const go = (n: N | null, x0: number, x1: number, d: number) => { if (!n) return; const x = (x0 + x1) / 2, y = 44 + d * 82; at.set(n.id, [x, y]); dots.push({ id: `${n.id}`, x, y, label: n.v, ...o(n) }); go(n.l, x0, x, d + 1); go(n.r, x, x1, d + 1); for (const c of [n.l, n.r]) if (c) wires.push({ a: `${n.id}`, b: `${c.id}` }) }
  go(t, 0, 640, 0)
  return { dots, wires, h: 60 + Math.max(4, high(t)) * 82, at }
}

/* ---------- insert ---------- */
type Ins = { root: N; cur: number; v: It | null; left: number[]; path: number[] }
export const bstInsert: Sim<Ins> = {
  id: 'bst-insert', name: b('BST: insert', 'BST: বসানো'),
  goal: (s) => b(`Put ${s.v?.v ?? 'every number'} into the tree. Compare it with the number where you stand: smaller goes left, bigger goes right. Press the next place.`, `${s.v ? `${s.v.v}-কে` : 'সব সংখ্যা'} [tree]-এ বসাও। যেখানে দাঁড়িয়ে আছ সেই সংখ্যার সাথে তুলনা করো: ছোট হলে বামে, বড় হলে ডানে। পরের জায়গাটা চাপো।`),
  sizes: { label: howMany, all: [3, 5, 7], def: 5 },
  // four floors at the end, so the balls never sit on each other on a phone
  start: (n = 5) => { let root: N, more: number[]; do { root = tree(n, n > 5 ? 4 : 3); const has = flat(root).map((x) => x.v); more = numbers(12, 10, 95).filter((x) => !has.includes(x)).slice(0, 3) } while (high(more.reduce<N>(add, root)) > 4); return { root, cur: root.id, v: it(more[0]), left: more.slice(1), path: [root.id] } },
  next: (s) => { if (!s.v) return null; const c = flat(s.root).find((n) => n.id === s.cur)!, L = s.v.v < c.v, k = L ? c.l : c.r, m = k ? `go${k.id}` : L ? 'L' : 'R'
    return { move: m, glow: [m], line: k ? 1 : 2, say: b(`${s.v.v} is ${L ? 'smaller' : 'bigger'} than ${c.v}. Go ${L ? 'left' : 'right'}${k ? '' : ': the place is empty, so it stays there'}.`, `${s.v.v} হলো ${c.v}-এর চেয়ে ${L ? 'ছোট' : 'বড়'}। ${L ? 'বামে' : 'ডানে'} যাও${k ? '' : ': জায়গাটা খালি, তাই ওখানেই বসবে'}।`), why: b(`${s.v.v} ${L ? '<' : '>'} ${c.v}, so ${L ? 'left' : 'right'}.`, `${s.v.v} ${L ? '<' : '>'} ${c.v}, তাই ${L ? 'বামে' : 'ডানে'}।`) } },
  apply: (s, m) => { if (!s.v) return null; const c = flat(s.root).find((n) => n.id === s.cur)!
    if (m.startsWith('go')) { const id = Number(m.slice(2)); return c.l?.id === id || c.r?.id === id ? { ...s, cur: id, path: [...s.path, id] } : null }
    if ((m === 'L' && c.l) || (m === 'R' && c.r) || (m !== 'L' && m !== 'R')) return null
    const root = edit(s.root, c.id, (n) => (m === 'L' ? { ...n, l: node(s.v!.v) } : { ...n, r: node(s.v!.v) }))!, [n, ...left] = s.left
    return { root, cur: root.id, v: n === undefined ? null : it(n), left, path: [root.id] } },
  tell: (s, m) => { const c = flat(s.root).find((n) => n.id === s.cur)!, L = m === 'L' || `go${c.l?.id}` === m; return b(`At ${c.v} you went ${L ? 'left' : 'right'} with ${s.v?.v}.`, `${c.v} থেকে ${s.v?.v} নিয়ে তুমি ${L ? 'বামে' : 'ডানে'} গিয়েছ।`) },
  result: (s) => ordered(s.root) ? b(`Read from left to right, the tree is sorted: ${say(s.root)}.`, `বাম থেকে ডানে পড়লে [tree] সাজানো: ${say(s.root)}।`) : b(`Read from left to right it is not sorted: ${say(s.root)}. A search will miss some numbers.`, `বাম থেকে ডানে পড়লে সাজানো নয়: ${say(s.root)}। খুঁজতে গেলে কিছু সংখ্যা পাওয়া যাবে না।`),
  View: ({ s, still }) => { const c = s.v ? flat(s.root).find((n) => n.id === s.cur) : undefined
    const g = lay(s.root, (n) => ({ tone: (n.id === s.cur && s.v ? 'mint' : s.v && !s.path.includes(n.id) && c?.l?.id !== n.id && c?.r?.id !== n.id ? 'dim' : undefined) as Tone, press: !still && (c?.l?.id === n.id || c?.r?.id === n.id) ? `go${n.id}` : undefined }))
    if (c) { const [x, y] = g.at.get(c.id)!, d = Math.max(36, 320 / 2 ** Math.round((y - 44) / 82 + 1)); for (const [k, has] of [['L', c.l], ['R', c.r]] as const) if (!has) { g.dots.push({ id: k, x: x + (k === 'L' ? -d : d), y: y + 82, label: '+', tone: 'ghost', press: still ? undefined : k }); g.wires.push({ a: `${c.id}`, b: k, tone: 'dim' }) } }
    return <div><p style={{ textAlign: 'center', margin: '0 0 6px' }}><T en={s.v ? `New number: ${s.v.v}` : 'All numbers are in'} bn={s.v ? `নতুন সংখ্যা: ${s.v.v}` : 'সব সংখ্যা বসেছে'} /></p><Web {...g} h={Math.max(g.h, 390)} /></div> },
}

/* ---------- delete ---------- */
type Del = { root: N | null; ask: number; round: number; n: number; gone: number }
const target = (t: N | null, round: number): number => { const a = flat(t); const by = [a.filter((x) => !x.l && !x.r), a.filter((x) => !x.l !== !x.r), a.filter((x) => x.l && x.r)][round] ?? []; return (by.length ? pick(by) : pick(a)).id }
const drop = (t: N | null, id: number): N | null => edit(t, id, (n) => { if (!n.l) return n.r; if (!n.r) return n.l; const m = least(n.r); return { ...n, id: m.id, v: m.v, r: drop(n.r, m.id) } })
export const bstDelete: Sim<Del> = {
  id: 'bst-delete', name: b('BST: delete', 'BST: মোছা'),
  goal: (s) => { const x = flat(s.root).find((n) => n.id === s.ask); return x && s.round < 3 ? b(`${x.v} has to leave the tree. Who takes its place, so that the tree stays in order? Press that number, or the empty place if nobody is needed.`, `${x.v}-কে [tree] থেকে বাদ দিতে হবে। কে তার জায়গা নিলে [tree] ঠিক থাকবে? সেই সংখ্যাটা চাপো, কাউকে না লাগলে খালি জায়গাটা চাপো।`) : b('Three numbers have left the tree.', 'তিনটা সংখ্যা [tree] থেকে বের হয়েছে।') },
  sizes: { label: howMany, all: [6, 8, 10], def: 8 },
  start: (n = 8) => { for (;;) { const root = tree(n), a = flat(root); if (a.some((x) => !x.l !== !x.r)) return { root, ask: target(root, 0), round: 0, n, gone: 0 } } },
  next: (s) => { const x = flat(s.root).find((n) => n.id === s.ask); if (!x || s.round >= 3) return null
    if (!x.l && !x.r) return { move: 'none', glow: ['none'], line: 0, say: b(`${x.v} has no children. Nobody is needed.`, `${x.v}-এর কোনো সন্তান নেই। কাউকে লাগবে না।`), why: b('A leaf can simply be cut off.', 'একদম নিচের পাতা সোজা কেটে ফেলা যায়।') }
    if (!x.l || !x.r) { const c = (x.l ?? x.r)!; return { move: `n${c.id}`, glow: [`n${c.id}`], line: 1, say: b(`${x.v} has one child, ${c.v}. The child moves up.`, `${x.v}-এর এক সন্তান, ${c.v}। সন্তান উপরে উঠে আসে।`), why: b(`Everything under ${c.v} already fits there.`, `${c.v}-এর নিচের সবাই ওখানে এমনিতেই মেলে।`) } }
    const m = least(x.r); return { move: `n${m.id}`, glow: [`n${m.id}`], line: 2, say: b(`${x.v} has two children. Take the next bigger number: once right, then left as far as you can. That is ${m.v}.`, `${x.v}-এর দুই সন্তান। ঠিক পরের বড় সংখ্যাটা নাও: একবার ডানে, তারপর যত পারো বামে। সেটা ${m.v}।`), why: b(`${m.v} is bigger than everything on the left and smaller than everything else on the right.`, `${m.v} বাম পাশের সবার চেয়ে বড়, ডান পাশের বাকি সবার চেয়ে ছোট।`) } },
  ok: (s, m) => { const x = flat(s.root).find((n) => n.id === s.ask)!; if (m === bstDelete.next(s)?.move) return true; if (!x.l || !x.r) return false; const all = flat(x.l); return m === `n${all[all.length - 1].id}` },
  apply: (s, m) => { const x = flat(s.root).find((n) => n.id === s.ask); if (!x) return null; let root: N | null
    if (m === 'none') root = edit(s.root, x.id, () => null)
    else { const c = flat(s.root).find((n) => `n${n.id}` === m); if (!c || c.id === x.id) return null; if ((!x.l || !x.r) && (x.l ?? x.r)?.id === c.id) root = drop(s.root, x.id); else { const rest = drop(s.root, c.id); root = edit(rest, x.id, (n) => ({ ...n, id: nid++, v: c.v })); if (!flat(root).some((n) => n.v === c.v)) root = edit(rest, flat(rest).find((n) => n.v === x.v)!.id, (n) => ({ ...n, id: nid++, v: c.v })) } }
    const round = s.round + 1; if (!root) return { ...s, root, round: 3 }
    return { ...s, root, round, ask: round < 3 ? target(root, round) : -1 } },
  tell: (s, m) => { const c = flat(s.root).find((n) => `n${n.id}` === m), x = flat(s.root).find((n) => n.id === s.ask); return c ? b(`You put ${c.v} in the place of ${x?.v}.`, `${x?.v}-এর জায়গায় তুমি ${c.v} বসিয়েছ।`) : b(`You said ${x?.v} needs nobody.`, `তুমি বলেছ ${x?.v}-এর জায়গায় কাউকে লাগবে না।`) },
  because: (s, m) => { if (m !== 'none') return null; return b('It still had children. They were cut off with it.', 'তার সন্তান ছিল। ওরাও সাথে কাটা পড়েছে।') },
  result: (s) => { const left = flat(s.root).length; return left < s.n - 3 ? b(`${s.n - 3 - left} numbers were lost by mistake.`, `ভুলে ${s.n - 3 - left}টা সংখ্যা হারিয়ে গেছে।`) : ordered(s.root) ? b(`The tree is still in order: ${say(s.root)}.`, `[tree] এখনো ঠিক আছে: ${say(s.root)}।`) : b(`The tree is out of order now: ${say(s.root)}.`, `[tree] আর ঠিক নেই: ${say(s.root)}।`) },
  View: ({ s, still }) => { const g = lay(s.root, (n) => ({ tone: n.id === s.ask ? 'pink' : undefined, tag: n.id === s.ask ? '✕' : undefined, press: still || n.id === s.ask || s.ask < 0 ? undefined : `n${n.id}` })); if (s.round < 3 && s.root) g.dots.push({ id: 'none', x: 590, y: 44, label: '∅', tone: 'ghost', press: still ? undefined : 'none' }); return <Web {...g} h={Math.max(g.h, 390)} /> },
}

/* ---------- walking a tree ---------- */
type Kind = 'in' | 'pre' | 'post' | 'level'
type Wk = { root: N; kind: Kind; out: number[] }
const RULE: Record<Kind, [string, string, string]> = { in: ['Inorder', 'left, me, right', 'বাম, আমি, ডান'], pre: ['Preorder', 'me, left, right', 'আমি, বাম, ডান'], post: ['Postorder', 'left, right, me', 'বাম, ডান, আমি'], level: ['Level order', 'floor by floor, from left to right', 'তলা ধরে ধরে, বাম থেকে ডানে'] }
const order = (t: N | null, k: Kind): N[] => { if (!t) return []; if (k === 'level') { const q = [t], o: N[] = []; while (q.length) { const x = q.shift()!; o.push(x); if (x.l) q.push(x.l); if (x.r) q.push(x.r) } return o } const l = order(t.l, k), r = order(t.r, k); return k === 'in' ? [...l, t, ...r] : k === 'pre' ? [t, ...l, ...r] : [...l, ...r, t] }
export const treeWalk: Sim<Wk> = {
  id: 'tree-walk', name: b('Walk the tree', 'Tree-এ হাঁটা'),
  goal: (s) => b(`${RULE[s.kind][0]}: ${RULE[s.kind][1]}. Press the numbers in that order.`, `${RULE[s.kind][0]}: ${RULE[s.kind][2]}। সেই ক্রমে সংখ্যাগুলো চাপো।`),
  sizes: { label: howMany, all: [5, 7, 10], def: 7 },
  start: (n = 7) => ({ root: tree(n), kind: pick(['in', 'pre', 'post', 'level'] as const), out: [] }),
  next: (s) => { const x = order(s.root, s.kind).find((n) => !s.out.includes(n.id)); if (!x) return null; const r = RULE[s.kind]
    return { move: `n${x.id}`, glow: [`n${x.id}`], line: ['pre', 'in', 'post', 'level'].indexOf(s.kind), say: b(`${x.v} comes next.`, `এরপর ${x.v}।`), why: b(`${r[0]} goes ${r[1]}, so it was the turn of ${x.v}.`, `${r[0]}-এর নিয়ম ${r[2]}, তাই ${x.v}-এর পালা ছিল।`) } },
  apply: (s, m) => { const id = Number(m.slice(1)); return s.out.includes(id) || !flat(s.root).some((n) => n.id === id) ? null : { ...s, out: [...s.out, id] } },
  tell: (s, m) => b(`You pressed ${flat(s.root).find((n) => `n${n.id}` === m)?.v}.`, `তুমি ${flat(s.root).find((n) => `n${n.id}` === m)?.v} চেপেছ।`),
  result: (s) => { const v = (a: number[]) => a.map((i) => flat(s.root).find((n) => n.id === i)?.v).join(', '), w = order(s.root, s.kind).map((n) => n.id); return v(w) === v(s.out) ? b(`${RULE[s.kind][0]}: ${v(w)}.${s.kind === 'in' ? ' It came out sorted!' : ''}`, `${RULE[s.kind][0]}: ${v(w)}।${s.kind === 'in' ? ' সাজানো বের হয়েছে!' : ''}`) : b(`${RULE[s.kind][0]} is ${v(w)}.`, `${RULE[s.kind][0]} হলো ${v(w)}।`) },
  View: ({ s, still }) => { const g = lay(s.root, (n) => ({ tone: s.out.includes(n.id) ? 'done' : undefined, tag: s.out.includes(n.id) ? String(s.out.indexOf(n.id) + 1) : undefined, press: still ? undefined : `n${n.id}` })); return <div><Web {...g} /><Strip label={<T en="Your order" bn="তোমার ক্রম" />} items={s.out.map((i) => flat(s.root).find((n) => n.id === i)!.v)} /></div> },
}

/* ---------- heap ---------- */
type Heap = { a: It[]; i: number; todo: number[]; out: number[] }
const dad = (i: number) => (i - 1) >> 1
const isHeap = (a: It[]) => a.every((x, i) => !i || a[dad(i)].v >= x.v)
const makeHeap = (n: number) => { const v = numbers(n, 10, 90); for (let i = 1; i < n; i++) for (let k = i; k && v[dad(k)] < v[k]; k = dad(k)) [v[k], v[dad(k)]] = [v[dad(k)], v[k]]; return v.map(it) }
const swap = (a: It[], i: number, j: number) => { const r = [...a]; [r[i], r[j]] = [r[j], r[i]]; return r }
const HeapView = ({ s, still, up }: { s: Heap; still?: boolean; up: boolean }) => {
  const near = up ? [dad(s.i)] : [2 * s.i + 1, 2 * s.i + 2], live = s.i >= 0 && !still
  const dots: Dot[] = s.a.map((x, i) => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return { id: `${i}`, x: ((k + 0.5) * 640) / 2 ** d, y: 44 + d * 84, label: x.v, tone: i === s.i ? 'gold' : undefined, press: live && i !== s.i && near.includes(i) ? `s${i}` : undefined } })
  return <div><Web dots={dots} wires={s.a.slice(1).map((_, i) => ({ a: `${dad(i + 1)}`, b: `${i + 1}` }))} h={Math.max(260, 66 + 84 * Math.ceil(Math.log2(s.a.length + 1)))} />
    <Strip index label={<T en="In the array" bn="array-তে" />} items={s.a.map((x) => x.v)} mark={s.i >= 0 ? [s.i] : []} />{s.out.length > 0 && <Strip label={<T en="Taken out" bn="বের হয়েছে" />} items={s.out} />}</div>
}
const feed = (s: Heap): Heap => (s.todo.length ? { ...s, a: [...s.a, it(s.todo[0])], i: s.a.length, todo: s.todo.slice(1) } : { ...s, i: -1 })
export const heapInsert: Sim<Heap> = {
  id: 'heap-insert', name: b('Heap: insert', 'Heap: বসানো'),
  goal: (s) => s.i < 0 ? b('All numbers are in the heap.', 'সব সংখ্যা heap-এ বসেছে।') : b(`${s.a[s.i].v} was added at the end. A parent must never be smaller than its child. Press the parent to change places, or say it can stay.`, `${s.a[s.i].v} শেষে যোগ হয়েছে। মা-বাবা কখনো সন্তানের চেয়ে ছোট হবে না। জায়গা বদলাতে উপরেরটা চাপো, নয়তো বলো ঠিক আছে।`),
  sizes: { label: howMany, all: [3, 5, 7, 10], def: 5 },
  start: (n = 5) => { const a = makeHeap(n); return feed({ a, i: -1, todo: [int(80, 99), int(40, 70), int(10, 99)], out: [] }) },
  next: (s) => { if (s.i < 0) return null; const v = s.a[s.i].v, p = s.i ? s.a[dad(s.i)].v : null
    return p !== null && v > p ? { move: `s${dad(s.i)}`, glow: [`s${dad(s.i)}`], line: 1, say: b(`${v} is bigger than its parent ${p}. Change places.`, `${v} তার উপরের ${p}-এর চেয়ে বড়। জায়গা বদলাও।`), why: b(`${v} > ${p}, so ${v} climbs up.`, `${v} > ${p}, তাই ${v} উপরে ওঠে।`) }
      : { move: 'stay', glow: ['stay'], line: 2, say: p === null ? b(`${v} is at the top. It can stay.`, `${v} একদম উপরে। এখানেই থাকবে।`) : b(`${v} is not bigger than its parent ${p}. It can stay.`, `${v} তার উপরের ${p}-এর চেয়ে বড় নয়। এখানেই থাকবে।`), why: p === null ? b(`Nobody is above ${v}.`, `${v}-এর উপরে কেউ নেই।`) : b(`${v} is below a number at least as big, so the rule holds.`, `${v}-এর উপরেরটা ছোট নয়, তাই নিয়ম ঠিক আছে।`) } },
  apply: (s, m) => { if (s.i < 0) return null; if (m === 'stay') return feed(s); return s.i && m === `s${dad(s.i)}` ? { ...s, a: swap(s.a, s.i, dad(s.i)), i: dad(s.i) } : null },
  tell: (s, m) => (m === 'stay' ? b(`You let ${s.a[s.i]?.v} stay.`, `তুমি ${s.a[s.i]?.v}-কে থাকতে দিয়েছ।`) : b(`You changed ${s.a[s.i]?.v} and ${s.a[Number(m.slice(1))]?.v}.`, `তুমি ${s.a[s.i]?.v} আর ${s.a[Number(m.slice(1))]?.v} বদলেছ।`)),
  result: (s) => (isHeap(s.a) ? b(`It is a proper heap. The biggest number, ${s.a[0].v}, sits at the top.`, `ঠিক heap হয়েছে। সবচেয়ে বড় ${s.a[0].v} একদম উপরে।`) : b('It is not a heap now: somewhere a child is bigger than its parent.', 'এটা আর heap নয়: কোথাও সন্তান তার উপরেরটার চেয়ে বড়।')),
  buttons: (s) => (s.i < 0 ? [] : [{ move: 'stay', label: b('It can stay', 'ঠিক আছে, থাকুক') }]),
  View: ({ s, still }) => <HeapView s={s} still={still} up />,
}
const take = (s: Heap): Heap => { if (s.out.length >= 3) return { ...s, i: -1 }; const a = [...s.a], top = a[0], z = a.pop()!; a[0] = z; return { ...s, a, i: 0, out: [...s.out, top.v] } }
export const heapRemove: Sim<Heap> = {
  id: 'heap-remove', name: b('Heap: take the biggest', 'Heap: সবচেয়ে বড়টা নেওয়া'),
  goal: (s) => s.i < 0 ? b('Three numbers were taken out.', 'তিনটা সংখ্যা বের করা হয়েছে।') : b(`${s.out[s.out.length - 1]} left from the top, and the last number, ${s.a[s.i].v}, jumped up there. Let it sink to the right place: press a child to change places.`, `উপর থেকে ${s.out[s.out.length - 1]} বের হয়েছে, আর শেষের ${s.a[s.i].v} উঠে এসেছে। তাকে ঠিক জায়গায় নামতে দাও: জায়গা বদলাতে নিচের একটা চাপো।`),
  sizes: { label: howMany, all: [6, 9, 12, 15], def: 9 },
  start: (n = 9) => take({ a: makeHeap(n), i: 0, todo: [], out: [] }),
  next: (s) => { if (s.i < 0) return null; const v = s.a[s.i].v, k = [2 * s.i + 1, 2 * s.i + 2].filter((x) => x < s.a.length), c = k.length ? k.reduce((x, y) => (s.a[y].v > s.a[x].v ? y : x)) : -1
    return c >= 0 && s.a[c].v > v ? { move: `s${c}`, glow: [`s${c}`], line: 2, say: b(`The bigger child is ${s.a[c].v}, and it beats ${v}. Change places.`, `নিচের বড়টা ${s.a[c].v}, সে ${v}-এর চেয়েও বড়। জায়গা বদলাও।`), why: b(`The biggest of the three must stand on top. That is ${s.a[c].v}.`, `তিনজনের মধ্যে সবচেয়ে বড়টা উপরে থাকবে। সেটা ${s.a[c].v}।`) }
      : { move: 'stay', glow: ['stay'], line: 3, say: b(c < 0 ? `${v} has no children. It can stay.` : `No child is bigger than ${v}. It can stay.`, c < 0 ? `${v}-এর নিচে কেউ নেই। এখানেই থাকবে।` : `নিচের কেউ ${v}-এর চেয়ে বড় নয়। এখানেই থাকবে।`), why: b(`${v} has found its place.`, `${v} নিজের জায়গা পেয়েছে।`) } },
  apply: (s, m) => { if (s.i < 0) return null; if (m === 'stay') return take(s); const c = Number(m.slice(1)); return (c === 2 * s.i + 1 || c === 2 * s.i + 2) && c < s.a.length ? { ...s, a: swap(s.a, s.i, c), i: c } : null },
  tell: heapInsert.tell,
  because: (s, m) => { if (m === 'stay') return null; const c = Number(m.slice(1)), o = c % 2 ? c + 1 : c - 1; return s.a[c]?.v > s.a[s.i].v && s.a[o]?.v > s.a[c].v ? b(`${s.a[c].v} would then stand above ${s.a[o].v}, which is bigger. Always take the bigger child.`, `তাহলে ${s.a[c].v}-এর নিচে পড়বে ${s.a[o].v}, যে তার চেয়ে বড়। সবসময় বড় সন্তানটা নাও।`) : null },
  result: (s) => { const right = s.out.every((x, i) => !i || s.out[i - 1] >= x); return right && isHeap(s.a) ? b(`They came out from big to small: ${s.out.join(', ')}. Go on like this and you have heap sort.`, `বড় থেকে ছোট হয়ে বের হয়েছে: ${s.out.join(', ')}। এভাবে চালিয়ে গেলেই heap sort।`) : b(`They came out as ${s.out.join(', ')}, and the heap is broken now.`, `বের হয়েছে ${s.out.join(', ')}, আর heap এখন ভাঙা।`) },
  buttons: heapInsert.buttons,
  View: ({ s, still }) => <HeapView s={s} still={still} up={false} />,
}
