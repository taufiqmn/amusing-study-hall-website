import { b, int, pick, type Sim } from './engine'
import { T } from './parts'
import { Strip, Web, type Tone } from './web'

// Graph games: BFS, DFS, topological order, Dijkstra, Prim, Kruskal.

type Edge = { a: string; b: string; w: number }
type G = { at: Record<string, [number, number]>; edges: Edge[] }
const SHAPES: { p: [number, number][]; e: [number, number][] }[] = [
  { p: [[62, 200], [205, 78], [205, 322], [395, 78], [395, 322], [575, 200]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5]] },
  { p: [[70, 80], [70, 320], [240, 200], [420, 80], [420, 320], [575, 200]], e: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5]] },
  { p: [[320, 52], [165, 150], [475, 150], [65, 330], [235, 330], [405, 330], [575, 330]], e: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 4], [4, 5], [5, 6]] },
]
SHAPES.push({ p: [[320, 60], [100, 190], [540, 190], [190, 345], [450, 345]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [0, 4]] },
  { p: [[75, 60], [320, 60], [565, 60], [75, 200], [320, 200], [565, 200], [75, 345], [320, 345], [565, 345]], e: [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [5, 8], [6, 7], [7, 8]] })
const PLACES = { label: b('Places', 'জায়গা'), all: [5, 6, 7, 9], def: 6 }
const mix = <X,>(a: X[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = int(0, i); [r[i], r[j]] = [r[j], r[i]] } return r }
export function graph(n = 6): G {
  const s = pick(SHAPES.filter((x) => x.p.length === n)), names = mix([...'ABCDEFGHI'].slice(0, n)), w = mix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14])
  return { at: Object.fromEntries(names.map((n, i) => [n, s.p[i]])), edges: s.e.map(([a, c], i) => ({ a: names[a], b: names[c], w: w[i] })) }
}
const names = (g: G) => Object.keys(g.at).sort()
const near = (g: G, x: string) => g.edges.flatMap((e) => (e.a === x ? [e.b] : e.b === x ? [e.a] : [])).sort()
const list = (a: string[]) => a.join(', ')

/* ---------- BFS and DFS ---------- */
type Walk = { g: G; out: string[]; wait: string[] } // wait: the queue (BFS) or the path (DFS)
const walk = (kind: 'bfs' | 'dfs'): Sim<Walk> => {
  const B = kind === 'bfs'
  const want = (s: Walk): string | null => {
    if (B) return s.wait[0] ?? null
    if (!s.out.length) return 'A'
    for (let i = s.wait.length - 1; i >= 0; i--) { const n = near(s.g, s.wait[i]).find((x) => !s.out.includes(x)); if (n) return n }
    return null
  }
  return {
    id: kind, name: b(B ? 'BFS' : 'DFS', B ? 'BFS' : 'DFS'),
    goal: () => B ? b('Visit every place in BFS order, starting at A. Near places first. If two are equally near, take the letter that comes first. Press them one by one.', 'A থেকে শুরু করে BFS ক্রমে সব জায়গায় যাও। আগে কাছেরগুলো। দুটো সমান কাছে হলে যে অক্ষর আগে আসে সেটা। একটা একটা করে চাপো।')
      : b('Visit every place in DFS order, starting at A. Go as deep as you can, then step back. Always take the letter that comes first. Press them one by one.', 'A থেকে শুরু করে DFS ক্রমে সব জায়গায় যাও। যত গভীরে পারো যাও, আটকালে ফিরে আসো। সবসময় যে অক্ষর আগে আসে সেটা নাও। একটা একটা করে চাপো।'),
    sizes: PLACES, start: (n) => ({ g: graph(n), out: [], wait: B ? ['A'] : [] }),
    next: (s) => {
      const x = want(s); if (!x) return null
      if (!s.out.length) return { move: 'A', glow: ['A'], line: 0, say: b('Start at A.', 'A থেকে শুরু করো।'), why: b('A is the starting place.', 'A হলো শুরুর জায়গা।') }
      if (B) return { move: x, glow: [x], line: 1, say: b(`${x} is first in the queue. Visit it.`, `[queue]-এর সামনে ${x}। ওখানে যাও।`), why: b(`${x} was waiting longest, so it is nearest to A.`, `${x} সবচেয়ে আগে লাইনে দাঁড়িয়েছে, তাই A-এর সবচেয়ে কাছে।`) }
      const top = s.wait[s.wait.length - 1], from = [...s.wait].reverse().find((k) => near(s.g, k).includes(x))!
      return { move: x, glow: [x], line: top === from ? 1 : 3, say: top === from ? b(`From ${top} go on to ${x}.`, `${top} থেকে ${x}-এ যাও।`) : b(`${top} is a dead end. Step back to ${from}, then go to ${x}.`, `${top} থেকে আর যাওয়া যায় না। ${from}-এ ফিরে ${x}-এ যাও।`), why: top === from ? b(`${x} is the first new neighbour of ${top}.`, `${top}-এর প্রথম নতুন প্রতিবেশী ${x}।`) : b(`After ${top} there was nothing new, so the way went back to ${from}.`, `${top}-এর পরে নতুন কিছু ছিল না, তাই পথ ${from}-এ ফিরেছে।`) }
    },
    apply: (s, m) => {
      if (!(m in s.g.at) || s.out.includes(m)) return null
      const out = [...s.out, m]
      if (B) return { ...s, out, wait: [...s.wait.filter((x) => x !== m), ...near(s.g, m).filter((x) => !out.includes(x) && !s.wait.includes(x))] }
      const i = s.wait.findLastIndex((k) => near(s.g, k).includes(m))
      return { ...s, out, wait: [...(i < 0 ? s.wait : s.wait.slice(0, i + 1)), m] }
    },
    tell: (_, m) => b(`You went to ${m}.`, `তুমি ${m}-এ গিয়েছ।`),
    because: (s, m) => (s.out.includes(m) ? b(`${m} was visited already.`, `${m}-এ আগেই যাওয়া হয়েছে।`) : null),
    result: (s) => b(`Your order: ${list(s.out) || 'nothing yet'}.`, `তোমার ক্রম: ${list(s.out) || 'এখনো কিছু নেই'}।`),
    View: ({ s, guide, still }) => <div><Web dots={names(s.g).map((n) => ({ id: n, x: s.g.at[n][0], y: s.g.at[n][1], label: n, tag: s.out.includes(n) ? String(s.out.indexOf(n) + 1) : undefined, tone: (s.out.includes(n) ? 'done' : guide && s.wait.includes(n) ? 'gold' : undefined) as Tone, press: still ? undefined : n }))}
      wires={s.g.edges.map((e) => ({ ...e, tone: s.out.includes(e.a) && s.out.includes(e.b) ? 'lit' as const : undefined }))} />
      {(guide || still) && <Strip label={B ? <T en="Queue" bn="Queue (লাইন)" /> : <T en="Path (stack)" bn="পথ (stack)" />} items={s.wait} />}</div>,
  }
}
export const bfs = walk('bfs'), dfs = walk('dfs')

/* ---------- topological order ---------- */
type Topo = { g: G; out: string[] }
const before = (s: Topo, x: string) => s.g.edges.filter((e) => e.b === x && !s.out.includes(e.a)).map((e) => e.a).sort()
export const topo: Sim<Topo> = {
  id: 'topo', name: b('Topological order', 'Topological order'),
  goal: () => b('An arrow from A to B means: A must be finished before B. Press the jobs in an order that works.', 'A থেকে B-তে তীর মানে: B-এর আগে A শেষ করতে হবে। কাজগুলো এমন ক্রমে চাপো যেন সব মেলে।'),
  sizes: PLACES, start: (n) => ({ g: graph(n), out: [] }),
  next: (s) => { const x = names(s.g).find((n) => !s.out.includes(n) && !before(s, n).length); if (!x) return null
    return { move: x, glow: names(s.g).filter((n) => !s.out.includes(n) && !before(s, n).length), line: 1, say: b(`${x} waits for nobody. Do it now.`, `${x} কারও অপেক্ষায় নেই। এখনই করো।`), why: b(`Every job with an arrow into ${x} was finished.`, `${x}-এর দিকে তীর আছে এমন সব কাজ শেষ ছিল।`) } },
  ok: (s, m) => !s.out.includes(m) && !before(s, m).length,
  apply: (s, m) => (m in s.g.at && !s.out.includes(m) ? { ...s, out: [...s.out, m] } : null),
  tell: (_, m) => b(`You did ${m}.`, `তুমি ${m} করেছ।`),
  because: (s, m) => { const w = before(s, m); return w.length ? b(`${m} still had to wait for ${list(w)}.`, `${m}-এর আগে ${list(w)} শেষ করা বাকি ছিল।`) : null },
  result: (s) => { const bad = s.g.edges.filter((e) => s.out.includes(e.b) && s.out.indexOf(e.a) > s.out.indexOf(e.b)).length; return bad ? b(`Your order breaks ${bad} arrow${bad > 1 ? 's' : ''}: ${list(s.out)}.`, `তোমার ক্রমে ${bad}টা তীর মানা হয়নি: ${list(s.out)}।`) : b(`Every arrow is respected: ${list(s.out)}.`, `সব তীর মানা হয়েছে: ${list(s.out)}।`) },
  View: ({ s, guide, still }) => <Web dots={names(s.g).map((n) => ({ id: n, x: s.g.at[n][0], y: s.g.at[n][1], label: n, tag: s.out.includes(n) ? String(s.out.indexOf(n) + 1) : undefined, under: guide && !s.out.includes(n) ? String(before(s, n).length) : undefined, tone: s.out.includes(n) ? 'done' : undefined, press: still ? undefined : n }))}
    wires={s.g.edges.map((e) => ({ ...e, arrow: true, tone: s.out.includes(e.a) ? 'dim' as const : undefined }))} />,
}

/* ---------- Dijkstra ---------- */
type Dij = { g: G; dist: Record<string, number>; prev: Record<string, string>; done: string[]; last?: string[] }
const INF = 999
const truth = (g: G) => { const d: Record<string, number> = Object.fromEntries(names(g).map((n) => [n, n === 'A' ? 0 : INF])); for (let i = 0; i < 12; i++) for (const e of g.edges) { d[e.b] = Math.min(d[e.b], d[e.a] + e.w); d[e.a] = Math.min(d[e.a], d[e.b] + e.w) } return d }
export const dijkstra: Sim<Dij> = {
  id: 'dijkstra', name: b('Dijkstra', 'Dijkstra'),
  goal: () => b('Find the shortest way from A to everywhere. The number under a place is the shortest way found so far. Always finish the unfinished place with the smallest number.', 'A থেকে সব জায়গার সবচেয়ে ছোট পথ বের করো। নিচের সংখ্যাটা এ পর্যন্ত পাওয়া সবচেয়ে ছোট পথ। যেগুলো শেষ হয়নি তাদের মধ্যে সবচেয়ে ছোট সংখ্যারটা চাপো।'),
  sizes: PLACES, start: (n) => { const g = graph(n); return { g, dist: Object.fromEntries(names(g).map((n) => [n, n === 'A' ? 0 : INF])), prev: {}, done: [] } },
  next: (s) => { const open = names(s.g).filter((n) => !s.done.includes(n)); if (!open.length) return null
    const x = open.reduce((a, c) => (s.dist[c] < s.dist[a] ? c : a)), better = s.g.edges.flatMap((e) => (e.a === x ? [[e.b, e.w]] : e.b === x ? [[e.a, e.w]] : []) as [string, number][]).filter(([n, w]) => !s.done.includes(n) && s.dist[x] + w < s.dist[n])
    return { move: x, glow: [x], line: 1, say: b(`${x} has the smallest number, ${s.dist[x]}. Finish it.`, `সবচেয়ে ছোট সংখ্যা ${x}-এর, ${s.dist[x]}। ওটা শেষ করো।`), why: better.length ? b(`From ${x} there is a shorter way: ${better.map(([n, w]) => `${n} = ${s.dist[x]} + ${w} = ${s.dist[x] + w}`).join(', ')}.`, `${x} হয়ে গেলে পথ ছোট হয়: ${better.map(([n, w]) => `${n} = ${s.dist[x]} + ${w} = ${s.dist[x] + w}`).join(', ')}।`) : b(`${x} was the nearest one, and it gives nobody a shorter way.`, `${x} সবচেয়ে কাছে ছিল, তার মাধ্যমে আর কারও পথ ছোট হয় না।`) } },
  ok: (s, m) => !s.done.includes(m) && s.dist[m] === Math.min(...names(s.g).filter((n) => !s.done.includes(n)).map((n) => s.dist[n])),
  apply: (s, m) => { if (!(m in s.g.at) || s.done.includes(m) || s.dist[m] === INF) return null
    const dist = { ...s.dist }, prev = { ...s.prev }, last: string[] = []
    for (const e of s.g.edges) { const n = e.a === m ? e.b : e.b === m ? e.a : null; if (n && !s.done.includes(n) && dist[m] + e.w < dist[n]) { dist[n] = dist[m] + e.w; prev[n] = m; last.push(n) } }
    return { ...s, dist, prev, last, done: [...s.done, m] } },
  tell: (_, m) => b(`You finished ${m}.`, `তুমি ${m} শেষ করেছ।`),
  because: (s, m) => { if (s.done.includes(m)) return b(`${m} was finished already.`, `${m} আগেই শেষ হয়েছে।`); if (s.dist[m] === INF) return b(`No way to ${m} was known yet.`, `${m}-এ যাওয়ার কোনো পথ তখনো জানা ছিল না।`); return b(`${m} had ${s.dist[m]}, and a smaller number was still open. A shorter way to ${m} could still turn up.`, `${m}-এর সংখ্যা ছিল ${s.dist[m]}, কিন্তু আরও ছোট সংখ্যা বাকি ছিল। ${m}-এর আরও ছোট পথ বের হতে পারত।`) },
  result: (s) => { const t = truth(s.g), n = names(s.g).filter((x) => t[x] !== s.dist[x]).length; return n ? b(`${n} of the distances could be shorter.`, `${n}টা দূরত্ব আরও ছোট হতে পারত।`) : b(`All shortest ways from A: ${names(s.g).map((x) => `${x} ${t[x]}`).join(', ')}.`, `A থেকে সবচেয়ে ছোট পথ: ${names(s.g).map((x) => `${x} ${t[x]}`).join(', ')}।`) },
  View: ({ s, still }) => <Web dots={names(s.g).map((n) => ({ id: n, x: s.g.at[n][0], y: s.g.at[n][1], label: n, tag: s.dist[n] === INF ? '∞' : String(s.dist[n]), tone: (s.done.includes(n) ? 'done' : s.last?.includes(n) ? 'gold' : undefined) as Tone, press: still ? undefined : n }))}
    wires={s.g.edges.map((e) => ({ ...e, text: String(e.w), tone: s.prev[e.a] === e.b || s.prev[e.b] === e.a ? 'lit' as const : undefined }))} />,
}

/* ---------- cheapest tree: Prim and Kruskal ---------- */
type Mst = { g: G; got: string[] }
const key = (e: Edge) => `${e.a}${e.b}`
const groups = (s: Mst) => { const id: Record<string, string> = Object.fromEntries(names(s.g).map((n) => [n, n])); for (const k of s.got) { const [x, y] = [id[k[0]], id[k[1]]]; for (const n in id) if (id[n] === y) id[n] = x } return id }
const best = (g: G) => { let sum = 0; const s: Mst = { g, got: [] }; for (const e of [...g.edges].sort((x, y) => x.w - y.w)) { const id = groups(s); if (id[e.a] !== id[e.b]) { s.got.push(key(e)); sum += e.w } } return sum }
const mst = (kind: 'prim' | 'kruskal'): Sim<Mst> => {
  const P = kind === 'prim'
  const allowed = (s: Mst) => { const id = groups(s); return s.g.edges.filter((e) => !s.got.includes(key(e)) && id[e.a] !== id[e.b] && (!P || id[e.a] === id.A || id[e.b] === id.A)) }
  return {
    id: kind, name: b(P ? 'Prim' : 'Kruskal', P ? 'Prim' : 'Kruskal'),
    goal: () => P ? b('Join all places with the cheapest cables. Start at A and grow: always take the cheapest cable that goes from your net to a new place. Press the number on a cable.', 'সবচেয়ে কম খরচে সব জায়গা জোড়া দাও। A থেকে শুরু করে বাড়াও: তোমার জাল থেকে নতুন জায়গায় যায় এমন সবচেয়ে সস্তা তারটা নাও। তারের উপরের সংখ্যাটা চাপো।')
      : b('Join all places with the cheapest cables. Take the cheapest cable of all, again and again, but never one that closes a circle. Press the number on a cable.', 'সবচেয়ে কম খরচে সব জায়গা জোড়া দাও। বারবার সবচেয়ে সস্তা তারটা নাও, কিন্তু যেটা গোল পথ বানায় সেটা নয়। তারের উপরের সংখ্যাটা চাপো।'),
    sizes: PLACES, start: (n) => ({ g: graph(n), got: [] }),
    next: (s) => { const e = allowed(s).sort((x, y) => x.w - y.w)[0]; if (!e) return null
      const cheaper = P ? [] : s.g.edges.filter((x) => x.w < e.w && !s.got.includes(key(x)))
      return { move: key(e), glow: [key(e)], line: P ? 1 : cheaper.length ? 2 : 1, say: b(`Take ${e.a}-${e.b}, it costs ${e.w}.`, `${e.a}-${e.b} নাও, খরচ ${e.w}।`), why: P ? b(`${e.w} was the cheapest cable from the net to a new place.`, `জাল থেকে নতুন জায়গায় যাওয়ার সবচেয়ে সস্তা তার ছিল ${e.w}।`) : cheaper.length ? b(`${cheaper.map((x) => x.w).sort((x, y) => x - y).join(' and ')} would close a circle, so ${e.w} is next.`, `${cheaper.map((x) => x.w).sort((x, y) => x - y).join(' আর ')} নিলে গোল পথ হয়ে যেত, তাই এরপর ${e.w}।`) : b(`${e.w} was the cheapest cable left, and it closes no circle.`, `বাকি তারের মধ্যে ${e.w} সবচেয়ে সস্তা, আর গোল পথও হয় না।`) } },
    apply: (s, m) => (s.g.edges.some((e) => key(e) === m) && !s.got.includes(m) ? { ...s, got: [...s.got, m] } : null),
    tell: (s, m) => b(`You took ${m[0]}-${m[1]} for ${s.g.edges.find((e) => key(e) === m)?.w ?? 0}.`, `তুমি ${m[0]}-${m[1]} নিয়েছ, খরচ ${s.g.edges.find((e) => key(e) === m)?.w ?? 0}।`),
    because: (s, m) => { const id = groups(s), x = id[m[0]], y = id[m[1]]; if (x === y) return b(`${m[0]} and ${m[1]} were joined already. This cable only makes a circle and costs money.`, `${m[0]} আর ${m[1]} আগেই জোড়া ছিল। এই তার শুধু গোল পথ বানায় আর খরচ বাড়ায়।`); if (P && x !== id.A && y !== id.A) return b('This cable does not touch your net yet.', 'এই তার এখনো তোমার জাল ছোঁয়নি।'); return b('A cheaper cable was possible.', 'আরও সস্তা তার নেওয়া যেত।') },
    result: (s) => { const sum = s.g.edges.filter((e) => s.got.includes(key(e))).reduce((a, e) => a + e.w, 0), t = best(s.g); return sum === t ? b(`Everything is joined for ${sum}. That is the lowest cost possible.`, `মোট ${sum} খরচে সব জোড়া। এর কমে সম্ভব নয়।`) : b(`You paid ${sum}. It can be done for ${t}.`, `তোমার খরচ ${sum}। ${t}-এ করা যায়।`) },
    View: ({ s, still }) => { const id = groups(s), size = (n: string) => Object.values(id).filter((x) => x === id[n]).length; return <Web dots={names(s.g).map((n) => ({ id: n, x: s.g.at[n][0], y: s.g.at[n][1], label: n, tone: (P ? id[n] === id.A : size(n) > 1) ? 'done' : undefined }))}
      wires={s.g.edges.map((e) => ({ ...e, text: String(e.w), press: still || s.got.includes(key(e)) ? undefined : key(e), tone: s.got.includes(key(e)) ? 'lit' as const : undefined }))} /> },
  }
}
export const prim = mst('prim'), kruskal = mst('kruskal')
