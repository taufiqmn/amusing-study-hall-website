import { b, howMany, int, it, numbers, places, type It, type Sim } from './engine'
import { Cube, T } from './parts'
import css from './Challenge.module.css'

// More array games: read and change by index, search, the biggest number, reverse.
// Insert and delete live in boxes.tsx.

const list = (a: It[]) => a.map((x) => x.v).join(', ')
const Fingers = ({ a, tags, still, press, from, to }: { a: It[]; tags?: Record<number, string>; still?: boolean; press?: boolean; from?: boolean; to?: boolean }) => (
  <div className={css.tube} data-many={a.length > 8 || undefined} style={{ marginTop: 30 }}>{a.map((x, i) => (
    <div key={i} className={css.slot} data-press={press && !still ? `p${i}` : undefined} data-to={to && !still ? `s${i}` : undefined} data-name={`s${i}`} style={press && !still ? { cursor: 'pointer' } : undefined}>
      {tags?.[i] && <b>{tags[i]}</b>}<Cube item={x} from={from && !still ? `${i}` : undefined} /><small>{i}</small>
    </div>))}</div>)

/* ---------- read and change ---------- */
type Ask = { k: 'read' | 'last' | 'find' | 'calc'; i: number; d?: number } | { k: 'write'; i: number; v: It } | { k: 'copy'; i: number; j: number }
type Index = { a: It[]; asks: Ask[]; at: number; good: number }
const line = (s: Index, q: Ask) => (q.k === 'write' ? `a[${q.i}] = ${q.v.v}` : q.k === 'copy' ? `a[${q.i}] = a[${q.j}]` : q.k === 'calc' ? `i = ${q.i - q.d!}, a[i + ${q.d}]` : q.k === 'last' ? 'a[n - 1]' : `a[${q.i}]`)
export const arrayIndex: Sim<Index> = {
  id: 'array-index', name: b('Read and change', 'পড়ো আর বদলাও'),
  sizes: { label: places, all: [5, 6, 7, 8, 9, 10], def: 7 },
  goal: (s) => { const q = s.asks[s.at]; if (!q) return b('All lines are done.', 'সব লাইন শেষ।'); const c = line(s, q)
    return q.k === 'read' ? b(`Which box is ${c}? Press it.`, `${c} কোন বাক্স? চাপো।`) : q.k === 'last' ? b(`n is ${s.a.length}. Which box is ${c}? Press it.`, `n হলো ${s.a.length}। ${c} কোন বাক্স? চাপো।`)
      : q.k === 'calc' ? b(`${c}. Which box is that? Press it.`, `${c}। এটা কোন বাক্স? চাপো।`) : q.k === 'find' ? b(`Someone prints a[?] and gets ${s.a[q.i].v}. Press the box it came from.`, `কেউ a[?] ছাপিয়ে ${s.a[q.i].v} পেয়েছে। কোন বাক্স থেকে এল? চাপো।`)
      : q.k === 'write' ? b(`Run the line ${c}. Drag the new number into the right box.`, `${c} লাইনটা চালাও। নতুন সংখ্যাটা ঠিক বাক্সে টেনে নাও।`) : b(`Run the line ${c}. Drag the number you read onto the box you write to.`, `${c} লাইনটা চালাও। যেখান থেকে পড়বে সেটা টেনে যেখানে লিখবে তার উপর ছাড়ো।`) },
  start: (n = 7) => { const kinds = (['read', 'write', 'last', 'copy', 'calc', 'find'] as const).slice(), out: Ask[] = [], v = numbers(n + 2, 10, 95)
    for (const k of [...kinds].sort(() => Math.random() - 0.5)) { const i = int(0, n - 1); if (k === 'write') out.push({ k, i, v: it(v[n]) }); else if (k === 'copy') { let j = int(0, n - 1); while (j === i) j = int(0, n - 1); out.push({ k, i, j }) } else if (k === 'last') out.push({ k, i: n - 1 }); else if (k === 'calc') { const d = int(1, 2); out.push({ k, d, i: Math.max(d, i) }) } else out.push({ k, i }) }
    // looking for a number needs every number to be there only once, so it comes before the copy
    out.sort((x, y) => (x.k === 'find' ? -1 : y.k === 'find' ? 1 : 0))
    return { a: v.slice(0, n).map(it), asks: out, at: 0, good: 0 } },
  next: (s) => { const q = s.asks[s.at]; if (!q) return null
    if (q.k === 'write') return { move: `new>${q.i}`, glow: ['new', `s${q.i}`], say: b(`Put ${q.v.v} into box ${q.i}. The old number is replaced.`, `${q.v.v}-কে ${q.i} নম্বর বাক্সে রাখো। পুরোনো সংখ্যাটা মুছে যাবে।`), why: b(`The box on the left of = gets the value. ${s.a[q.i].v} is gone.`, `= চিহ্নের বামের বাক্স মান পায়। ${s.a[q.i].v} আর নেই।`) }
    if (q.k === 'copy') return { move: `${q.j}>${q.i}`, glow: [`${q.j}`, `s${q.i}`], say: b(`Read box ${q.j} and write into box ${q.i}: drag ${s.a[q.j].v} there.`, `${q.j} নম্বর বাক্স পড়ে ${q.i} নম্বরে লেখো: ${s.a[q.j].v} টেনে নাও।`), why: b(`The right side is read, the left side is written. Box ${q.j} keeps its number: this is a copy.`, `ডান পাশ পড়া হয়, বাম পাশে লেখা হয়। ${q.j} নম্বর বাক্সে সংখ্যাটা থেকেই যায়: এটা কপি।`) }
    const n = s.a.length, why = q.k === 'last' ? b(`Counting starts at 0, so the last index is ${n} - 1 = ${n - 1}.`, `গোনা শুরু 0 থেকে, তাই শেষ [index] ${n} - 1 = ${n - 1}।`) : q.k === 'calc' ? b(`First the sum in the brackets: ${q.i - q.d!} + ${q.d} = ${q.i}.`, `আগে বন্ধনীর ভেতরের যোগ: ${q.i - q.d!} + ${q.d} = ${q.i}।`) : q.k === 'find' ? b(`${s.a[q.i].v} stands at index ${q.i}.`, `${s.a[q.i].v} আছে ${q.i} নম্বর [index]-এ।`) : b(`Index ${q.i} is box number ${q.i + 1}, because counting starts at 0.`, `[index] ${q.i} মানে ${q.i + 1} নম্বর বাক্স, কারণ গোনা শুরু 0 থেকে।`)
    return { move: `p${q.i}`, glow: [`p${q.i}`], say: b(`Press the box with index ${q.i}.`, `${q.i} নম্বর [index]-এর বাক্স চাপো।`), why } },
  apply: (s, m) => { const q = s.asks[s.at]; if (!q) return null; const ok = arrayIndex.next(s)!.move === m.replace('>s', '>') ? 1 : 0, go = (a: It[]) => ({ ...s, a, at: s.at + 1, good: s.good + ok })
    if (/^p\d+$/.test(m)) return q.k === 'write' || q.k === 'copy' ? null : go(s.a)
    const [f, t] = m.split('>'), p = Number(t?.replace('s', '')); if (!Number.isInteger(p) || p >= s.a.length) return null
    const x = f === 'new' ? q.k === 'write' && q.v : f !== `${p}` && s.a[+f] && it(s.a[+f].v); return x ? go(s.a.map((y, i) => (i === p ? x : y))) : null },
  ok: (s, m) => arrayIndex.next(s)?.move === m.replace('>s', '>'),
  tell: (s, m) => { const c = line(s, s.asks[s.at]), [f, t] = m.split('>'), p = Number((t ?? m).replace(/\D/g, '')); return t === undefined ? b(`For ${s.asks[s.at].k === 'find' ? s.a[s.asks[s.at].i].v : c} you pressed index ${p}.`, `${s.asks[s.at].k === 'find' ? s.a[s.asks[s.at].i].v : c}-এর জন্য তুমি ${p} নম্বর চেপেছ।`) : b(`For ${c} you put ${f === 'new' ? 'the new number' : `box ${f}`} into box ${p}.`, `${c}-এর জন্য তুমি ${f === 'new' ? 'নতুন সংখ্যাটা' : `${f} নম্বর বাক্স`} ${p} নম্বরে রেখেছ।`) },
  because: (s, m) => { const q = s.asks[s.at], p = Number(m.replace(/^.*\D/, '')); return m.startsWith('p') && p === q.i + 1 && q.k !== 'last' ? b('One too far to the right. The first box has index 0, not 1.', 'এক ঘর বেশি ডানে। প্রথম বাক্সের নম্বর 0, 1 নয়।') : q.k === 'copy' && m.replace('s', '') === `${q.i}>${q.j}` ? b('The wrong way round. The box on the left of = is the one that changes.', 'উল্টো হয়ে গেছে। = চিহ্নের বামের বাক্সটাই বদলায়।') : null },
  result: (s) => b(`${s.good} of ${s.asks.length} lines were right. The array is now ${list(s.a)}.`, `${s.asks.length}টার মধ্যে ${s.good}টা লাইন ঠিক। [array] এখন ${list(s.a)}।`),
  View: ({ s, still }) => { const q = s.asks[s.at], drag = q?.k === 'write' || q?.k === 'copy'; return (
    <div className={css.quick}>
      <code style={{ fontSize: 'clamp(20px, 4.6vw, 27px)', fontWeight: 700, minHeight: 34 }}>{q ? (q.k === 'find' ? `a[?]  →  ${s.a[q.i].v}` : line(s, q)) : '✓'}</code>
      <div className={css.hand}>{q?.k === 'write' && <Cube item={q.v} from={still ? undefined : 'new'} gold />}</div>
      <Fingers a={s.a} still={still} press={!!q && !drag} from={q?.k === 'copy'} to={drag} />
    </div>) },
}

/* ---------- search one by one ---------- */
type Look = { a: It[]; want: number; at: number; end: '' | 'yes' | 'no' }
export const arraySearch: Sim<Look> = {
  id: 'array-search', name: b('Search', 'খোঁজা'),
  sizes: { label: howMany, all: [5, 8, 10], def: 8 },
  goal: (s) => b(`Where is ${s.want}? The numbers are not sorted, so open the boxes one by one from index 0.`, `${s.want} কোথায়? সংখ্যাগুলো সাজানো নয়, তাই 0 নম্বর থেকে একটা একটা করে খোলো।`),
  start: (n = 8) => { const v = numbers(n + 1, 10, 95), gone = Math.random() < 0.25; return { a: v.slice(0, n).map(it), want: gone ? v[n] : v[int(1, n - 1)], at: -1, end: '' } },
  next: (s) => { if (s.end) return null; const x = s.a[s.at], i = s.at + 1
    if (x?.v === s.want) return { move: 'found', glow: ['found'], say: b(`Here it is, at index ${s.at}. Press "Found it".`, `এই তো, ${s.at} নম্বরে। "পেয়েছি" চাপো।`), why: b('Stop as soon as you have it. Looking further is wasted work.', 'পেলেই থামো। আর দেখা মানে বাড়তি কাজ।') }
    if (i >= s.a.length) return { move: 'none', glow: ['none'], say: b('That was the last box. Press "It is not here".', 'এটাই ছিল শেষ বাক্স। "এখানে নেই" চাপো।'), why: b(`Only after all ${s.a.length} boxes can you be sure.`, `${s.a.length}টা বাক্স দেখার পরেই নিশ্চিত হওয়া যায়।`) }
    return { move: `open${i}`, glow: [`open${i}`], say: b(`${x ? `${x.v} is not ${s.want}. ` : ''}Open index ${i}.`, `${x ? `${x.v} আর ${s.want} এক নয়। ` : ''}${i} নম্বর খোলো।`), why: b(`i goes up by one: now i is ${i}.`, `i এক করে বাড়ে: এখন i হলো ${i}।`) } },
  apply: (s, m) => (m === 'found' ? (s.at < 0 ? null : { ...s, end: 'yes' }) : m === 'none' ? { ...s, end: 'no' } : m === `open${s.at + 1}` && s.at + 1 < s.a.length ? { ...s, at: s.at + 1 } : null),
  tell: (_, m) => (m === 'found' ? b('You said "Found it".', 'তুমি বলেছ "পেয়েছি"।') : m === 'none' ? b('You said "It is not here".', 'তুমি বলেছ "এখানে নেই"।') : b(`You opened index ${m.slice(4)}.`, `তুমি ${m.slice(4)} নম্বর খুলেছ।`)),
  because: (s, m) => (m.startsWith('open') && m !== `open${s.at + 1}` ? b('You jumped over a box. The number could have been in there.', 'তুমি একটা বাক্স বাদ দিয়ে গেছ। সংখ্যাটা ওখানেই থাকতে পারত।') : null),
  result: (s) => { const i = s.a.findIndex((x) => x.v === s.want); return i < 0 ? b(`${s.want} is not in the array. That took ${s.a.length} looks.`, `${s.want} এই [array]-তে নেই। ${s.a.length} বার দেখতে হয়েছে।`) : b(`${s.want} is at index ${i}. That takes ${i + 1} looks.`, `${s.want} আছে ${i} নম্বরে। ${i + 1} বার দেখতে হয়।`) },
  buttons: () => [{ move: 'found', label: b('Found it', 'পেয়েছি') }, { move: 'none', label: b('It is not here', 'এখানে নেই') }],
  View: ({ s, still }) => <div className={css.doors}>{s.a.map((x, i) => <div key={x.id}><button type="button" className={css.door} data-press={still || s.end || i <= s.at ? undefined : `open${i}`} data-open={i === s.at || undefined} data-off={i < s.at || undefined} disabled={still || i <= s.at}>{i <= s.at || s.end ? x.v : '?'}</button><small>{i}</small></div>)}</div>,
}

/* ---------- the biggest or the smallest ---------- */
type Best = { a: It[]; i: number; best: number; big: boolean }
export const arrayMax: Sim<Best> = {
  id: 'array-max', name: b('Biggest, smallest', 'সবচেয়ে বড়, ছোট'),
  sizes: { label: howMany, all: [5, 7, 10], def: 7 },
  goal: (s) => b(`Find the ${s.big ? 'biggest' : 'smallest'} number the way a program does. It remembers one number, best, and compares it with a[i], box after box.`, `প্রোগ্রাম যেভাবে করে সেভাবে সবচেয়ে ${s.big ? 'বড়' : 'ছোট'} সংখ্যাটা বের করো। সে একটা সংখ্যা মনে রাখে, best, আর প্রতি বাক্সে a[i]-এর সাথে মেলায়।`),
  start: (n = 7) => { for (;;) { const a = numbers(n, 10, 95).map(it), big = Math.random() < 0.6; let k = 0, c = 0; a.forEach((x, i) => { if (big ? x.v > a[k].v : x.v < a[k].v) { k = i; c++ } }); if (c > 0 && c < n - 1) return { a, i: 1, best: 0, big } } },
  next: (s) => { const x = s.a[s.i]?.v, y = s.a[s.best].v; if (x === undefined) return null; const yes = s.big ? x > y : x < y
    return yes ? { move: 'new', glow: ['new'], say: b(`${x} is ${s.big ? 'bigger' : 'smaller'} than ${y}. Remember ${x}.`, `${x} হলো ${y}-এর চেয়ে ${s.big ? 'বড়' : 'ছোট'}। ${x} মনে রাখো।`), why: b(`best was ${y}. Now best is ${x}.`, `best ছিল ${y}। এখন best হলো ${x}।`) }
      : { move: 'keep', glow: ['keep'], say: b(`${x} is not ${s.big ? 'bigger' : 'smaller'} than ${y}. Keep ${y} and go on.`, `${x} কিন্তু ${y}-এর চেয়ে ${s.big ? 'বড়' : 'ছোট'} নয়। ${y}-ই থাক, এগিয়ে যাও।`), why: b(`${y} stays the ${s.big ? 'biggest' : 'smallest'} so far.`, `এখন পর্যন্ত সবচেয়ে ${s.big ? 'বড়' : 'ছোট'} ${y}-ই।`) } },
  apply: (s, m) => (s.i >= s.a.length || (m !== 'new' && m !== 'keep') ? null : { ...s, best: m === 'new' ? s.i : s.best, i: s.i + 1 }),
  tell: (s, m) => (m === 'new' ? b(`At ${s.a[s.i].v} you said: remember it.`, `${s.a[s.i].v}-এ তুমি বলেছ: মনে রাখো।`) : b(`At ${s.a[s.i].v} you kept ${s.a[s.best].v}.`, `${s.a[s.i].v}-এ তুমি ${s.a[s.best].v} রেখে দিয়েছ।`)),
  result: (s) => { const w = (s.big ? Math.max : Math.min)(...s.a.map((x) => x.v)), y = s.a[s.best].v; return y === w ? b(`Your answer ${y} is right. ${s.a.length} numbers need ${s.a.length - 1} compares.`, `তোমার উত্তর ${y} ঠিক। ${s.a.length}টা সংখ্যায় ${s.a.length - 1}টা তুলনা লাগে।`) : b(`Your answer is ${y}, but it should be ${w}.`, `তোমার উত্তর ${y}, কিন্তু হওয়ার কথা ${w}।`) },
  buttons: (s) => [{ move: 'new', label: s.big ? b('Bigger: remember this one', 'বড়: এটা মনে রাখো') : b('Smaller: remember this one', 'ছোট: এটা মনে রাখো') }, { move: 'keep', label: b('No: keep the old one', 'না: আগেরটাই থাক') }],
  View: ({ s, still }) => <div className={css.quick}><div className={css.hand}><T en="best =" bn="best =" /><Cube item={{ ...s.a[s.best], id: -1 }} gold /></div><Fingers a={s.a} still={still} tags={s.i < s.a.length ? { [s.i]: 'i' } : undefined} /></div>,
}

/* ---------- reverse ---------- */
type Rev = { a: It[]; want: It[]; turn: boolean }
const swapAt = (s: Rev): [number, number] | null => { const i = s.a.findIndex((x, k) => x !== s.want[k]); return i < 0 ? null : [i, s.a.indexOf(s.want[i])] }
export const arrayReverse: Sim<Rev> = {
  id: 'array-reverse', name: b('Reverse', 'উল্টাও'),
  sizes: { label: howMany, all: [4, 5, 6, 7, 8, 9], def: 6 },
  goal: () => b('Turn the array around without a second array. Swap the two ends, then step inwards. Drag one block onto the other to swap them.', 'আরেকটা array ছাড়াই এটা উল্টে দাও। আগে দুই মাথা অদলবদল, তারপর এক ধাপ ভেতরে। একটা ব্লক আরেকটার উপর ছাড়লে জায়গা বদলায়।'),
  start: (n = 6) => { const a = numbers(n, 10, 95).map(it); return { a, want: [...a].reverse(), turn: true } },
  next: (s) => { const p = swapAt(s); if (!p) return null; const [l, r] = p, x = s.a[l].v, y = s.a[r].v
    return { move: `${l}>s${r}`, glow: [`${l}`, `s${r}`], say: b(`Swap a[${l}] and a[${r}]: drag ${x} onto ${y}.`, `a[${l}] আর a[${r}] অদলবদল করো: ${x}-কে ${y}-এর উপর ছাড়ো।`), why: b(`${y} belongs at index ${l}, and ${x} at index ${r}. Both ends are done, so step inwards.`, `${y}-এর জায়গা ${l} নম্বরে, ${x}-এর ${r} নম্বরে। দুই মাথা শেষ, তাই ভেতরে এগোও।`) } },
  ok: (s, m) => { const p = swapAt(s); return !!p && (m === `${p[0]}>s${p[1]}` || m === `${p[1]}>s${p[0]}`) },
  apply: (s, m) => { const [f, t] = m.split('>s').map(Number), a = [...s.a]; if (!a[f] || !a[t] || f === t) return null; [a[f], a[t]] = [a[t], a[f]]; return { ...s, a } },
  tell: (s, m) => { const [f, t] = m.split('>s').map(Number); return b(`You swapped ${s.a[f].v} and ${s.a[t].v}.`, `তুমি ${s.a[f].v} আর ${s.a[t].v} অদলবদল করেছ।`) },
  because: (s, m) => { const p = swapAt(s), [f, t] = m.split('>s').map(Number); return p && (f < p[0] || t < p[0] || f > p[1] || t > p[1]) ? b('One of them was already in its final place.', 'একটা আগে থেকেই নিজের শেষ জায়গায় ছিল।') : null },
  result: (s) => (swapAt(s) ? b(`Not turned around yet: ${list(s.a)}.`, `এখনো পুরো উল্টায়নি: ${list(s.a)}।`) : b(`Turned around: ${list(s.a)}. It took only ${Math.floor(s.a.length / 2)} swaps.`, `উল্টে গেছে: ${list(s.a)}। লেগেছে মাত্র ${Math.floor(s.a.length / 2)}টা অদলবদল।`)),
  View: ({ s, guide, still }) => { const p = guide ? swapAt(s) : null; return <div className={css.quick}><Fingers a={s.a} still={still} from to tags={p ? { [p[0]]: 'left', [p[1]]: 'right' } : undefined} /></div> },
}
export const arrayGames = [arrayIndex, arraySearch, arrayMax, arrayReverse]
