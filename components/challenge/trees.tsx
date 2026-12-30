import { b, it, numbers, pick, type It, type Sim } from './engine'
import { Cube, T } from './parts'
import css from './Challenge.module.css'

/* ---------- linked list: only the arrows move ---------- */
type Job = { kind: 'after' | 'first' | 'remove'; node?: string; want: Record<string, string> }
type List = { nodes: It[]; fresh: It | null; next: Record<string, string>; jobs: Job['kind'][]; job: Job; round: number }
const val = (s: List, k: string) => (k === 'end' ? 'end' : k === 'head' ? 'head' : String(s.nodes.find((x) => `${x.id}` === k)?.v ?? '?'))
const chain = (n: Record<string, string>) => { const out: string[] = []; let k = n.head; while (k && k !== 'end' && out.length < 9) { if (out.includes(k)) return { out, loop: true }; out.push(k); k = n[k] } return { out, loop: false } }
const nextJob = (s: Omit<List, 'job'>): List => {
  const ids = chain(s.next).out, kind = s.jobs[s.round]
  if (!kind) return { ...s, job: { kind: 'remove', want: s.next } }
  if (kind === 'remove') { const i = pick([1, 2]), x = ids[i]; return { ...s, fresh: null, job: { kind, node: x, want: { ...s.next, [ids[i - 1]]: s.next[x] } } } }
  const f = it(numbers(1, 10, 95)[0]), k = `${f.id}`, p = kind === 'first' ? 'head' : pick(ids.slice(0, 2))
  const now = { ...s.next, [k]: '' }
  return { ...s, fresh: f, nodes: [...s.nodes, f], next: now, job: { kind, node: p, want: { ...s.next, [k]: s.next[p], [p]: k } } }
}
const same = (a: Record<string, string>, c: Record<string, string>) => Object.keys(c).every((k) => a[k] === c[k])
export const linked: Sim<List> = {
  id: 'linked-list', name: b('Linked list', 'Linked list'),
  goal: (s) => (s.job.kind === 'first' ? b(`Put ${s.fresh?.v} at the start of the list. Pull a line from the dot of a node to the node it should point to.`, `${s.fresh?.v}-কে তালিকার শুরুতে বসাও। একটা [node]-এর বিন্দু থেকে দাগ টেনে যাকে দেখাবে তার উপর ছাড়ো।`)
    : s.job.kind === 'after' ? b(`Put ${s.fresh?.v} right after ${val(s, s.job.node!)}. Pull a line from the dot of a node to the node it should point to.`, `${val(s, s.job.node!)}-এর ঠিক পরে ${s.fresh?.v} বসাও। একটা [node]-এর বিন্দু থেকে দাগ টেনে যাকে দেখাবে তার উপর ছাড়ো।`)
    : b(`Take ${val(s, s.job.node ?? 'end')} out of the list. One arrow is enough.`, `তালিকা থেকে ${val(s, s.job.node ?? 'end')} বাদ দাও। একটা তীরই যথেষ্ট।`)),
  start: () => { const nodes = numbers(4).map(it), k = nodes.map((x) => `${x.id}`), next: Record<string, string> = { head: k[0] }; k.forEach((x, i) => { next[x] = k[i + 1] ?? 'end' }); return nextJob({ nodes, fresh: null, next, jobs: [pick(['after', 'first'] as const), 'remove'], round: 0 }) },
  next: (s) => {
    if (!s.jobs[s.round]) return null
    const w = s.job.want, f = s.fresh && `${s.fresh.id}`
    const go = (k: string, why: Next2) => ({ move: `${k}>${w[k]}`, glow: [k, `n${w[k]}`], say: b(`Point ${val(s, k)} to ${val(s, w[k])}.`, `${val(s, k)} থেকে ${val(s, w[k])}-এ তীর দাও।`), why: b(why[0], why[1]) })
    if (f && s.next[f] !== w[f]) return go(f, [`The new node takes hold of the rest first. If ${val(s, s.job.node!)} lets go of ${val(s, w[f])} too early, nobody knows where ${val(s, w[f])} is.`, `নতুন [node] আগে বাকি তালিকাটা ধরে। ${val(s, s.job.node!)} আগেই ${val(s, w[f])}-কে ছেড়ে দিলে ${val(s, w[f])} কোথায়, কেউ জানবে না।`])
    const k = Object.keys(w).find((x) => s.next[x] !== w[x]); if (!k) return null
    return go(k, s.job.kind === 'remove' ? [`${val(s, k)} skips over ${val(s, s.job.node!)}. Nothing points to ${val(s, s.job.node!)} any more, so it is out.`, `${val(s, k)} এখন ${val(s, s.job.node!)}-কে টপকে যায়। ${val(s, s.job.node!)}-কে আর কেউ দেখায় না, তাই সে বাদ।`] : k === s.job.node ? ['Now the rest is safe, so this arrow may turn to the new node.', 'বাকি তালিকা এখন নিরাপদ, তাই এই তীর নতুন [node]-এ ঘুরতে পারে।'] : [`${val(s, k)} lost its right neighbour, so repair that arrow.`, `${val(s, k)} তার পরেরটাকে হারিয়েছে, তীরটা ঠিক করো।`])
  },
  apply: (s, m) => { const [f, t0] = m.split('>'), t = t0?.replace(/^n/, ''); if (!(f in s.next) || !t || f === t || s.next[f] === t) return null
    const n = { ...s, next: { ...s.next, [f]: t } }
    if (!same(n.next, s.job.want)) return n
    return nextJob({ ...n, round: s.round + 1, fresh: null, ...(s.job.kind === 'remove' ? { nodes: s.nodes.filter((x) => `${x.id}` !== s.job.node), next: Object.fromEntries(Object.entries(n.next).filter(([k]) => k !== s.job.node)) } : { nodes: chain(n.next).out.map((k) => s.nodes.find((x) => `${x.id}` === k)!) }) }) },
  ok: (s, m) => linked.next(s)?.move === m.replace('>n', '>'),
  tell: (s, m) => { const [f, t] = m.split('>'); return b(`You pointed ${val(s, f)} to ${val(s, t.replace(/^n/, ''))}.`, `তুমি ${val(s, f)} থেকে ${val(s, t.replace(/^n/, ''))}-এ তীর দিয়েছ।`) },
  because: (s, m) => { const [f, t] = m.split('>'); return s.fresh && f === s.job.node && t.replace(/^n/, '') === `${s.fresh.id}` ? b(`Too early. At that moment nothing pointed to ${val(s, s.job.want[`${s.fresh.id}`])}, and the rest of the list was lost.`, `বেশি আগে হয়ে গেছে। তখন ${val(s, s.job.want[`${s.fresh.id}`])}-কে কেউ দেখাচ্ছিল না, বাকি তালিকা হারিয়ে গিয়েছিল।`) : null },
  result: (s) => { const c = chain(s.next); return b(`From head: ${c.out.map((k) => val(s, k)).join(' → ')}${c.loop ? ', and then in circles for ever' : ''}.`, `[head] থেকে: ${c.out.map((k) => val(s, k)).join(' → ')}${c.loop ? ', তারপর গোল হয়ে ঘুরতেই থাকবে' : ''}।`) },
  View: ({ s, still }) => {
    const row = s.nodes.filter((x) => x !== s.fresh), xs: Record<string, [number, number]> = { head: [7, 30], end: [94, 30] }
    row.forEach((x, i) => { xs[`${x.id}`] = [22 + (i * 60) / Math.max(1, row.length - 1), 30] })
    if (s.fresh) { const p = s.job.node === 'head' ? 14 : (xs[s.job.node!]?.[0] ?? 40) + 9; xs[`${s.fresh.id}`] = [p, 78] }
    return (
      <div className={css.links}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{Object.entries(s.next).map(([k, t]) => { const a = xs[k], c = xs[t]; if (!a || !c) return null
          const flat = a[1] === c[1], jump = flat && Math.abs(c[0] - a[0]) > 24, x1 = a[0] + (flat ? 4 : 3), x2 = c[0] - (flat ? 5.5 : 3), y1 = a[1], y2 = c[1] + (flat ? 0 : c[1] < a[1] ? 13 : -13)
          return <g key={k}><path d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${jump ? -14 : (y1 + y2) / 2} ${x2} ${y2 - (jump ? 11 : 0)}`} /><circle cx={x2} cy={y2 - (jump ? 11 : 0)} r="0.1" /></g> })}</svg>
        {Object.entries(xs).map(([k, [x, y]]) => { const node = s.nodes.find((n) => `${n.id}` === k); return (
          <div key={k} className={css.node} style={{ left: `${x}%`, top: `${y}%` }} data-to={still || k === 'head' ? undefined : `n${k}`} data-kind={node ? (node === s.fresh ? 'fresh' : undefined) : k}>
            {node ? <Cube item={node} gold={node === s.fresh} /> : <span>{k}</span>}
            {k !== 'end' && <button type="button" className={css.port} data-from={still ? undefined : k} data-line aria-label={`${val(s, k)}: next`} />}
          </div>) })}
      </div>)
  },
}
type Next2 = [string, string]

/* ---------- N queens ---------- */
type Board = { n: number; q: (number | null)[]; over: boolean }
export const attacks = (q: (number | null)[], r: number, c: number) => q.findIndex((k, i) => k !== null && i !== r && (k === c || Math.abs(k - c) === Math.abs(i - r)))
const solve = (q: (number | null)[]): (number | null)[] | null => {
  const r = q.indexOf(null); if (r < 0) return q
  for (let c = 0; c < q.length; c++) if (attacks(q, r, c) < 0) { const n = [...q]; n[r] = c; const s = solve(n); if (s) return s }
  return null
}
const cell = (m: string) => m.split('>')[1].split(',').map(Number) as [number, number]
const clash = (q: (number | null)[]) => q.findIndex((c, r) => c !== null && attacks(q, r, c) >= 0)
export const queens: Sim<Board> = {
  id: 'n-queens', name: b('N-Queens', 'N-Queens'),
  goal: (s) => b(`Put ${s.n} queens on the board, one in each row, so that no queen can attack another: not in a column, not on a diagonal. Press a square, or drag the queen. Press a queen to take it back.`, `বোর্ডে ${s.n}টা রানি বসাও, প্রতি সারিতে একটা, যেন কেউ কাউকে মারতে না পারে: কলামেও না, কোনাকুনিও না। ঘরে চাপো বা রানি টেনে আনো। তুলে নিতে রানির উপর চাপো।`),
  start: () => { const n = pick([4, 5, 5, 6]); return { n, q: Array(n).fill(null), over: false } },
  next: (s) => {
    if (s.over) return null
    const bad = clash(s.q)
    if (bad < 0 && !s.q.includes(null)) return { move: 'done', glow: ['done'], say: b('All queens are safe. Press "I am finished".', 'সব রানি নিরাপদ। "আমার শেষ" চাপো।'), why: b('Every row has a queen and nobody attacks anybody.', 'প্রতি সারিতে রানি আছে, কেউ কাউকে মারতে পারে না।') }
    const full = bad < 0 ? solve(s.q) : null
    if (full) { const r = s.q.indexOf(null), c = full[r]!; return { move: `q>${r},${c}`, glow: [`${r},${c}`], say: b(`Row ${r}: column ${c} is safe, and the rest can still work out.`, `${r} নম্বর সারি: ${c} নম্বর কলাম নিরাপদ, আর বাকিটাও মেলানো যাবে।`), why: b(`Row ${r}, column ${c} was a safe square.`, `${r} নম্বর সারির ${c} নম্বর কলাম নিরাপদ ঘর ছিল।`) } }
    const last = bad >= 0 ? bad : s.q.reduce<number>((a, c, i) => (c !== null ? i : a), 0)
    return { move: `${last}>bin`, glow: [`queen${last}`], say: bad >= 0 ? b(`The queen in row ${last} is under attack. Take it back.`, `${last} নম্বর সারির রানি আক্রমণে আছে। তুলে নাও।`) : b(`Nobody is attacked, but one row has no safe square left. Take back the queen in row ${last} and try another place. This is backtracking.`, `কেউ আক্রমণে নেই, কিন্তু একটা সারিতে আর নিরাপদ ঘর নেই। ${last} নম্বর সারির রানি তুলে অন্য জায়গায় চেষ্টা করো। এটাই [backtracking]।`), why: b('Going back one step is part of the method.', 'এক ধাপ ফিরে যাওয়া এই পদ্ধতিরই অংশ।') }
  },
  ok: (s, m) => (m.endsWith('bin') ? 'free' : m === 'done' ? !s.q.includes(null) && clash(s.q) < 0 : attacks(s.q, ...cell(m)) < 0),
  apply: (s, m) => { if (m === 'done') return { ...s, over: true }; const q = [...s.q]; if (m.endsWith('bin')) { q[Number(m.split('>')[0])] = null; return { ...s, q } } const [r, c] = cell(m); if (!(r >= 0 && c >= 0)) return null; q[r] = c; return { ...s, q } },
  tell: (s, m) => { if (m === 'done') return b('You said it was finished.', 'তুমি বলেছ শেষ।'); if (m.endsWith('bin')) return b('You took a queen back.', 'তুমি একটা রানি তুলে নিয়েছ।'); const [r, c] = cell(m); return b(`You put a queen on row ${r}, column ${c}.`, `তুমি ${r} নম্বর সারির ${c} নম্বর কলামে রানি বসিয়েছ।`) },
  because: (s, m) => { if (m === 'done') return s.q.includes(null) ? b('Some rows had no queen yet.', 'কিছু সারিতে তখনো রানি ছিল না।') : b('Two queens could still attack each other.', 'দুটো রানি তখনো একে অন্যকে মারতে পারত।'); if (m.endsWith('bin')) return null; const [r, c] = cell(m), a = attacks(s.q, r, c); if (a < 0) return null; const same2 = s.q[a] === c; return b(`The queen in row ${a}, column ${s.q[a]} attacks that square ${same2 ? 'down the column' : 'on the diagonal'}.`, `${a} নম্বর সারির ${s.q[a]} নম্বর কলামের রানি ${same2 ? 'কলাম বরাবর' : 'কোনাকুনি'} ওই ঘরে মারতে পারে।`) },
  result: (s) => { const k = s.q.filter((c, r) => c !== null && attacks(s.q, r, c) < 0).length; return b(`${k} of ${s.n} queens are safe.`, `${s.n}টার মধ্যে ${k}টা রানি নিরাপদ।`) },
  buttons: () => [{ move: 'done', label: b('I am finished', 'আমার শেষ') }],
  View: ({ s, guide, still }) => (
    <div className={css.chess}>
      <div className={css.grid} style={{ gridTemplateColumns: `repeat(${s.n}, 1fr)` }}>{s.q.map((qc, r) => Array.from({ length: s.n }, (_, c) => { const here = qc === c, a = attacks(s.q, r, c) >= 0, live = !still && !s.over
        return <button key={`${r},${c}`} type="button" data-dark={(r + c) % 2 || undefined} data-hit={((guide || still || s.over) && a && (here || !still)) || undefined} data-to={live ? `${r},${c}` : undefined} data-press={live ? (here ? `${r}>bin` : `q>${r},${c}`) : undefined} data-name={here ? `queen${r}` : `${r},${c}`} aria-label={`${r}, ${c}`} disabled={still}>{here && <Queen />}</button> }))}</div>
      {!still && !s.over && s.q.includes(null) && <div className={css.tray}><T en="Drag me" bn="আমাকে টানো" /><button type="button" className={css.queenBtn} data-from="q"><Queen /></button></div>}
    </div>),
}
export const QueenShape = () => <><path d="M10 38h28l2-19-8 7-3-13-5 11-5-11-3 13-8-7z" fill="#ffcf57" stroke="#8a5200" strokeWidth="2" strokeLinejoin="round" /><path d="M10 38h28v4H10z" fill="#f09a12" stroke="#8a5200" strokeWidth="2" strokeLinejoin="round" /><g fill="#fff3c4" stroke="#8a5200" strokeWidth="1.8"><circle cx="8" cy="17" r="3" /><circle cx="19" cy="11" r="3" /><circle cx="29" cy="11" r="3" /><circle cx="40" cy="17" r="3" /></g></>
export const Queen = () => <svg viewBox="0 0 48 48" aria-hidden="true"><QueenShape /></svg>

/* ---------- Huffman tree ---------- */
export type HNode = { id: number; w: number; ch?: string; l?: HNode; r?: HNode }
type Huff = { word: string; roots: HNode[]; ask: { ch: string; options: string[] }[]; at: number }
export const codesOf = (n: HNode, at = ''): [string, string][] => (n.ch ? [[n.ch, at || '0']] : [...codesOf(n.l!, `${at}0`), ...codesOf(n.r!, `${at}1`)])
export const HUFF_WORDS = ['BANGLADESH', 'ABRACADABRA', 'BOOKKEEPER', 'MISSISSIPPI', 'BANANABREAD'] as const
let hid = 1
export const leaves = (word: string): HNode[] => { const m = new Map<string, number>(); for (const c of word) m.set(c, (m.get(c) ?? 0) + 1); return [...m].map(([ch, w]) => ({ id: hid++, w, ch })).sort((a, c) => a.w - c.w || (a.ch! < c.ch! ? -1 : 1)) }
const bits = (n: HNode, word: string) => { const c = new Map(codesOf(n)); return [...word].reduce((t, x) => t + c.get(x)!.length, 0) }
function Tree({ n }: { n: HNode }) {
  let x = 0
  const at: { n: HNode; x: number; d: number }[] = [], lines: [number, number, number, number, string][] = []
  const walk = (k: HNode, d: number): number => { if (k.ch) { const me = x++ * 44 + 22; at.push({ n: k, x: me, d }); return me } const a = walk(k.l!, d + 1), c = walk(k.r!, d + 1), me = (a + c) / 2; at.push({ n: k, x: me, d }); lines.push([me, d, a, d + 1, '0'], [me, d, c, d + 1, '1']); return me }
  walk(n, 0)
  const W = x * 44, deep = Math.max(...at.map((p) => p.d)), H = 46 + deep * 52, y = (d: number) => 22 + d * 52
  return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W }} className={css.tree} aria-hidden="true">{lines.map((l, i) => <g key={i}><path d={`M${l[0]} ${y(l[1])}L${l[2]} ${y(l[3])}`} /><text x={(l[0] + l[2]) / 2 + (l[4] === '0' ? -8 : 8)} y={(y(l[1]) + y(l[3])) / 2 + 4}>{l[4]}</text></g>)}{at.map((p) => <g key={p.n.id} data-leaf={!!p.n.ch || undefined}><rect x={p.x - 19} y={y(p.d) - 19} width="38" height="38" rx="12" /><text x={p.x} y={y(p.d) + (p.n.ch ? 0 : 6)} data-big>{p.n.ch ?? p.n.w}</text>{p.n.ch && <text x={p.x} y={y(p.d) + 14} data-small>{p.n.w}</text>}</g>)}</svg>
}
export const huffman: Sim<Huff> = {
  id: 'huffman', name: b('Huffman tree', 'Huffman tree'),
  goal: (s) => (s.roots.length > 1 ? b(`Make short codes for the letters of ${s.word}. Drag one of the two smallest trees onto the other one, again and again, until one tree is left.`, `${s.word}-এর অক্ষরগুলোর ছোট কোড বানাও। সবচেয়ে ছোট দুটো [tree]-এর একটাকে অন্যটার উপর টানো, বারবার, যতক্ষণ না একটা থাকে।`)
    : s.ask[s.at] ? b(`Walk from the top to ${s.ask[s.at].ch}. Left is 0, right is 1. What is its code?`, `উপর থেকে ${s.ask[s.at].ch} পর্যন্ত হাঁটো। বামে 0, ডানে 1। তার কোড কী?`) : b(`The codes for ${s.word} are ready.`, `${s.word}-এর কোড তৈরি।`)),
  start: () => { const word = pick(HUFF_WORDS); return { word, roots: leaves(word), ask: [], at: 0 } },
  next: (s) => {
    if (s.roots.length > 1) { const [x, y] = [...s.roots].sort((a, c) => a.w - c.w); return { move: `t${x.id}>t${y.id}`, glow: [`t${x.id}`, `t${y.id}`], say: b(`Join the two smallest: ${x.w} and ${y.w}.`, `সবচেয়ে ছোট দুটো জোড়া দাও: ${x.w} আর ${y.w}।`), why: b(`The two smallest numbers were ${x.w} and ${y.w}. Rare letters go deep, so frequent ones get short codes.`, `সবচেয়ে ছোট দুটো ছিল ${x.w} আর ${y.w}। কম আসা অক্ষর নিচে যায়, তাই বেশি আসা অক্ষর ছোট কোড পায়।`) } }
    const a = s.ask[s.at]; if (!a) return null
    const c = codesOf(s.roots[0]).find((x) => x[0] === a.ch)![1]
    return { move: `code${c}`, glow: [`code${c}`], say: b(`From the top: ${[...c].map((x) => (x === '0' ? 'left' : 'right')).join(', ')}. That is ${c}.`, `উপর থেকে: ${[...c].map((x) => (x === '0' ? 'বামে' : 'ডানে')).join(', ')}। মানে ${c}।`), why: b(`The way to ${a.ch} is ${[...c].map((x) => (x === '0' ? 'left' : 'right')).join(', ')}, so its code is ${c}.`, `${a.ch}-এর পথ হলো ${[...c].map((x) => (x === '0' ? 'বামে' : 'ডানে')).join(', ')}, তাই কোড ${c}।`) }
  },
  ok: (s, m) => { if (s.roots.length === 1) return huffman.next(s)?.move === m; const [f, t] = m.split('>'), a = s.roots.find((r) => `t${r.id}` === f), c = s.roots.find((r) => `t${r.id}` === t), w = s.roots.map((r) => r.w).sort((x, y) => x - y); if (!a || !c || a === c) return false; const p = [a.w, c.w].sort((x, y) => x - y); return p[0] === w[0] && p[1] === w[1] },
  apply: (s, m) => {
    if (m.startsWith('code')) return s.ask[s.at] ? { ...s, at: s.at + 1 } : null
    const [f, t] = m.split('>'), a = s.roots.find((r) => `t${r.id}` === f), c = s.roots.find((r) => `t${r.id}` === t); if (!a || !c || a === c) return null
    const [l, r] = a.w <= c.w ? [a, c] : [c, a], j: HNode = { id: hid++, w: a.w + c.w, l, r }, roots = s.roots.filter((x) => x !== a && x !== c), k = roots.findIndex((x) => x.w > j.w); roots.splice(k < 0 ? roots.length : k, 0, j)
    if (roots.length > 1) return { ...s, roots }
    const all = codesOf(roots[0]), ask = [...all].sort(() => Math.random() - 0.5).slice(0, 2).map(([ch, code]) => ({ ch, options: [code, ...all.filter((x) => x[1] !== code).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x[1])].sort() }))
    return { ...s, roots, ask, at: 0 } },
  tell: (s, m) => { if (m.startsWith('code')) return b(`You said the code of ${s.ask[s.at]?.ch} is ${m.slice(4)}.`, `তুমি বলেছ ${s.ask[s.at]?.ch}-এর কোড ${m.slice(4)}।`); const [a, c] = m.split('>').map((k) => s.roots.find((r) => `t${r.id}` === k)?.w); return b(`You joined ${a} and ${c}.`, `তুমি ${a} আর ${c} জোড়া দিয়েছ।`) },
  result: (s) => { if (s.roots.length > 1) return b('The tree is not finished.', '[tree] শেষ হয়নি।'); const mine = bits(s.roots[0], s.word); let r = leaves(s.word); while (r.length > 1) { r.sort((a, c) => a.w - c.w); const [a, c, ...o] = r; r = [...o, { id: 0, w: a.w + c.w, l: a, r: c }] } const best = bits(r[0], s.word); return b(`Your tree writes ${s.word} with ${mine} bits. The best possible is ${best}, and plain text needs ${s.word.length * 8}.`, `তোমার [tree] দিয়ে ${s.word} লিখতে লাগে ${mine} বিট। সবচেয়ে কম সম্ভব ${best}, আর সাধারণ লেখায় লাগে ${s.word.length * 8}।`) },
  buttons: (s) => (s.roots.length === 1 && s.ask[s.at] ? s.ask[s.at].options.map((o) => ({ move: `code${o}`, label: b(o, o) })) : []),
  View: ({ s, still }) => <div className={css.forest}>{s.roots.map((r) => <button key={r.id} type="button" className={css.root} data-from={still || s.roots.length < 2 ? undefined : `t${r.id}`} data-to={still || s.roots.length < 2 ? undefined : `t${r.id}`} data-key={`h${r.id}`} aria-label={`${r.ch ?? ''} ${r.w}`}><Tree n={r} /></button>)}</div>,
}

/* ---------- infix to postfix ---------- */
type Post = { inn: string[]; all: string[]; st: string[]; out: string[] }
const PRE: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 }
const EXPR = ['A+B*C', '(A+B)*C', 'A*(B+C)-D', 'A+B*C-D', '(A-B)*(C+D)', 'A*B+C/D', 'A-(B+C)*D']
export const postfix: Sim<Post> = {
  id: 'infix-postfix', name: b('Infix to postfix', 'Infix থেকে postfix'),
  goal: (s) => b(`Turn ${s.all.join('')} into postfix. Letters go straight down. Signs wait on the stack. Drag the next piece, or the top of the stack.`, `${s.all.join('')}-কে postfix বানাও। অক্ষর সোজা নিচে যায়। চিহ্ন [stack]-এ অপেক্ষা করে। পরের টুকরোটা টানো, অথবা [stack]-এর উপরেরটা।`),
  start: () => { const e = [...pick(EXPR)]; return { inn: e, all: e, st: [], out: [] } },
  next: (s) => {
    const x = s.inn[0], top = s.st[s.st.length - 1]
    const pop = (en: string, bn: string) => ({ move: 'top>out', glow: ['top', 'out'], say: b(`Take ${top} from the stack and write it down.`, `[stack] থেকে ${top} নিয়ে নিচে লেখো।`), why: b(en, bn) })
    if (!x) return top ? pop('The expression is finished, so the stack is emptied from the top.', 'রাশি শেষ, তাই [stack] উপর থেকে খালি হয়।') : null
    if (/[A-Z]/.test(x)) return { move: 'in>out', glow: ['in', 'out'], say: b(`${x} is a letter. Write it down.`, `${x} একটা অক্ষর। নিচে লেখো।`), why: b(`${x} is a letter, and letters never wait.`, `${x} একটা অক্ষর, অক্ষর কখনো অপেক্ষা করে না।`) }
    if (x === '(') return { move: 'in>st', glow: ['in', 'st'], say: b('( goes on the stack and waits for its partner.', '( [stack]-এ গিয়ে তার জোড়ার অপেক্ষা করে।'), why: b('An opening bracket always goes on the stack.', 'শুরুর বন্ধনী সবসময় [stack]-এ যায়।') }
    if (x === ')') return top === '(' || !top ? { move: 'in>bin', glow: ['in', 'bin'], say: b('Both brackets meet. Throw them away.', 'দুই বন্ধনী মিলেছে। ফেলে দাও।'), why: b('Postfix has no brackets, so the pair disappears.', 'postfix-এ বন্ধনী নেই, তাই জোড়াটা মুছে যায়।') } : pop(`) waits until everything after ( has left the stack.`, `( এর পরের সব না বের হওয়া পর্যন্ত ) অপেক্ষা করে।`)
    return top && top !== '(' && PRE[top] >= PRE[x] ? pop(`${top} is as strong as ${x} or stronger, so it goes first.`, `${top} হলো ${x}-এর সমান বা বেশি শক্তিশালী, তাই আগে যায়।`)
      : { move: 'in>st', glow: ['in', 'st'], say: b(`${x} waits on the stack.`, `${x} [stack]-এ অপেক্ষা করবে।`), why: b(!top || top === '(' ? `Nothing stronger was waiting, so ${x} goes on the stack.` : `${x} is stronger than ${top}, so it sits on top of it.`, !top || top === '(' ? `শক্তিশালী কেউ অপেক্ষায় ছিল না, তাই ${x} [stack]-এ যায়।` : `${top}-এর চেয়ে ${x} শক্তিশালী, তাই তার উপরে বসে।`) }
  },
  apply: (s, m) => { const [f, to] = m.split('>'), x = f === 'in' ? s.inn[0] : s.st[s.st.length - 1]; if (!x || !['out', 'st', 'bin'].includes(to) || (f === 'top' && to === 'st')) return null
    const inn = f === 'in' ? s.inn.slice(1) : s.inn, st = f === 'top' ? s.st.slice(0, -1) : s.st
    if (to === 'out') return { ...s, inn, st, out: [...s.out, x] }
    if (to === 'st') return { ...s, inn, st: [...st, x] }
    return { ...s, inn, st: x === ')' && st[st.length - 1] === '(' ? st.slice(0, -1) : st } },
  tell: (s, m) => { const [f, to] = m.split('>'), x = f === 'in' ? s.inn[0] : s.st[s.st.length - 1]; return to === 'out' ? b(`You wrote ${x} down.`, `তুমি ${x} নিচে লিখেছ।`) : to === 'st' ? b(`You put ${x} on the stack.`, `তুমি ${x} [stack]-এ রেখেছ।`) : b(`You threw ${x} away.`, `তুমি ${x} ফেলে দিয়েছ।`) },
  result: (s) => b(`Your postfix: ${s.out.join(' ')}`, `তোমার postfix: ${s.out.join(' ')}`),
  View: ({ s, still }) => { const Tok = ({ x, from, k }: { x: string; from?: string; k: string }) => <Cube item={{ id: 0, v: /[A-Z]/.test(x) ? 40 : 5 }} label={x} from={from} gold={/[()]/.test(x)} key={k} />; return (
    <div className={css.quick}>
      <div className={css.hand}><T en="Next" bn="পরেরটা" />{s.inn.map((x, i) => <Tok key={`${s.inn.length - i}`} k={`${i}`} x={x} from={!still && !i ? 'in' : undefined} />)}</div>
      <div className={css.scene}><div className={css.jar} data-to={still ? undefined : 'st'}>{[...s.st].reverse().map((x, i) => <Tok key={s.st.length - i} k={`s${i}`} x={x} from={!still && !i ? 'top' : undefined} />)}</div>
        <div className={css.outs}><div className={css.zone} data-to={still ? undefined : 'out'}><T en="Postfix" bn="postfix" />{s.out.map((x, i) => <Tok key={i} k={`o${i}`} x={x} />)}</div><div className={`${css.zone} ${css.bin}`} data-to={still ? undefined : 'bin'}><T en="Bin for brackets" bn="বন্ধনীর ঝুড়ি" /></div></div></div>
    </div>) },
}
