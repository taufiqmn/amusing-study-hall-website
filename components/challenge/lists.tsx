import { b, int, it, numbers, type It, type Sim } from './engine'
import { Cube, T } from './parts'
import css from './Challenge.module.css'

// More linked list games: link loose boxes, look for a number, turn every arrow around,
// take the list apart. The first game (add and remove) lives in trees.tsx.

type Arrows = Record<string, string>
type Spot = [number, number]
const END = 'end'
const nodes: Sim<unknown>['sizes'] = { label: b('Nodes', 'Node'), all: [3, 4, 5], def: 4 }
const name = (a: It[], k: string) => (k === END ? 'NULL' : k === 'head' || k === 'tail' ? k : String(a.find((x) => `${x.id}` === k)?.v ?? '…'))
const cut = (m: string) => { const [f, t = ''] = m.split('>'); return [f, t.replace(/^n/, '')] as const }

/** boxes on a sheet (in percent) and arrows between them */
function Sheet({ items, at, next, still, pull, take, press, look }: {
  items: It[]; at: Record<string, Spot>; next: Arrows; still?: boolean
  /** arrows can be pulled from these */ pull?: (k: string) => boolean; /** the whole box can be dragged */ take?: boolean
  press?: (k: string) => string | undefined; look?: (x: It) => { gold?: boolean; dim?: boolean; label?: string }
}) {
  return (
    <div className={css.links}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{Object.entries(next).map(([k, t]) => {
        const a = at[k], c = t === END && at.start && a && a[0] < 50 && k !== 'head' ? at.start : at[t]; if (!a || !c) return null
        const dx = c[0] - a[0], flat = Math.abs(a[1] - c[1]) < 4, jump = flat && Math.abs(dx) > 24, dir = Math.sign(dx) || 1, up = a[1] < 50 ? -1 : 1
        const x1 = a[0] + (flat ? 4 * dir : 0), y1 = a[1], x2 = c[0] - (flat && !jump ? 5.5 * dir : 0), y2 = jump ? c[1] + up * 14 : flat ? c[1] : c[1] + (c[1] < a[1] ? 15 : -15)
        return <g key={k}><path d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${jump ? a[1] + up * 42 : (y1 + y2) / 2} ${x2} ${y2}`} /><circle cx={x2} cy={y2} r="0.1" /></g> })}</svg>
      {Object.entries(at).map(([k, [x, y]]) => { const box = items.find((n) => `${n.id}` === k), id = k === 'start' ? END : k, root = k === 'head' || k === 'tail', p = press?.(id)
        return (
          <div key={k} className={css.node} style={{ left: `${x}%`, top: `${y}%`, cursor: p && !still ? 'pointer' : undefined }} data-kind={box ? undefined : root ? 'head' : 'end'} data-to={still || root || press ? undefined : `n${id}`} data-press={still ? undefined : p}>
            {box ? <Cube item={box} from={take && !still ? `box${k}` : undefined} {...look?.(box)} /> : <span>{id === END ? 'NULL' : k}</span>}
            {id !== END && pull?.(k) && <button type="button" className={css.port} data-from={still ? undefined : k} data-line aria-label={`${name(items, k)}: next`} />}
          </div>) })}
    </div>)
}
/** a long list walks to the right, then comes back underneath */
const snake = (keys: string[]): Record<string, Spot> => Object.fromEntries(keys.map((k, i) => [k, i < 5 ? [7 + i * 21.5, 27] : [93 - (i - 5) * 21.5, 75]] as [string, Spot]))

/* ---------- loose boxes become a list ---------- */
type Build = { items: It[]; at: Record<string, Spot>; next: Arrows; want: [string, string][]; sorted: boolean; ring: boolean; tail: boolean }
export const listBuild: Sim<Build> = {
  id: 'list-build', name: b('Link the boxes', 'বাক্স জোড়া দাও'),
  sizes: { label: b('Boxes', 'বাক্স'), all: [3, 4, 5, 6, 7], def: 4 },
  goal: (s) => { const v = s.want.slice(0, s.items.length).map(([, t]) => name(s.items, t)).join(' → ')
    return b(`These boxes are not a list yet. ${s.sorted ? 'Link them from the smallest to the biggest' : `Make the list ${v}`}. Pull a line from the dot of head to the first box, then from box to box. ${s.ring ? 'This list is a circle: the last box points to the first one again.' : 'The last box points to NULL.'}${s.tail ? ' tail must point to the last box.' : ''}`,
      `বাক্সগুলো এখনো list হয়নি। ${s.sorted ? 'ছোট থেকে বড় জোড়া দাও' : `এই list বানাও: ${v}`}। [head]-এর বিন্দু থেকে প্রথম বাক্সে দাগ টানো, তারপর এক বাক্স থেকে পরেরটায়। ${s.ring ? 'এই list গোল: শেষ বাক্স আবার প্রথমটাকে দেখায়।' : 'শেষ বাক্স দেখায় NULL।'}${s.tail ? ' tail দেখাবে শেষ বাক্সকে।' : ''}`) },
  start: (n = 4) => {
    const items = numbers(n, 10, 95).map(it), kind = int(0, 3), sorted = kind === 1, ring = kind === 3, tail = kind === 2
    const spots = ([[26, 24], [43, 24], [60, 24], [77, 24], [26, 74], [43, 74], [60, 74], [77, 74]] as Spot[]).sort(() => Math.random() - 0.5)
    const at: Record<string, Spot> = { head: [8, 24], ...(tail ? { tail: [8, 74] as Spot } : {}), ...(ring ? {} : { end: [94, 49] as Spot }) }
    items.forEach((x, i) => { at[`${x.id}`] = spots[i] })
    const line = (sorted ? [...items].sort((x, y) => x.v - y.v) : [...items].sort(() => Math.random() - 0.5)).map((x) => `${x.id}`), last = line[n - 1]
    return { items, at, next: {}, want: [['head', line[0]], ...line.map((k, i) => [k, line[i + 1] ?? (ring ? line[0] : END)] as [string, string]), ...(tail ? [['tail', last] as [string, string]] : [])], sorted, ring, tail }
  },
  next: (s) => { const w = s.want.find(([k, t]) => s.next[k] !== t); if (!w) return null
    const [k, t] = w, A = name(s.items, k), B = name(s.items, t), i = s.want.indexOf(w)
    const why = k === 'head' ? b(`head always knows the first box. Here that is ${B}.`, `[head] সবসময় প্রথম বাক্স চেনে। এখানে সেটা ${B}।`)
      : k === 'tail' ? b(`tail knows the last box, ${B}. So adding at the end needs no walk.`, `tail শেষ বাক্স ${B}-কে চেনে। তাই শেষে যোগ করতে হাঁটতে হয় না।`)
      : t === END ? b(`${A} is the last box. NULL says: the list ends here.`, `${A} শেষ বাক্স। NULL মানে: list এখানেই শেষ।`)
      : i === s.items.length ? b(`${A} is the last box, and it points to the first one. That closes the circle.`, `${A} শেষ বাক্স, আর সে দেখায় প্রথমটাকে। তাতেই গোল পুরো হয়।`)
      : b(`${B} comes right after ${A}${s.sorted ? ': it is the next bigger number' : ''}.`, `${A}-এর ঠিক পরে ${B}${s.sorted ? ': সেটা পরের বড় সংখ্যা' : ''}।`)
    return { move: `${k}>n${t}`, glow: [k, `n${t}`], say: b(`Point ${A} to ${B}.`, `${A} থেকে ${B}-এ তীর দাও।`), why } },
  ok: (s, m) => { const [f, t] = cut(m); return s.next[f] !== t && s.want.some(([k, w]) => k === f && w === t) },
  apply: (s, m) => { const [f, t] = cut(m); return !s.want.some(([k]) => k === f) || f === t || s.next[f] === t || !(t in s.at) ? null : { ...s, next: { ...s.next, [f]: t } } },
  tell: (s, m) => { const [f, t] = cut(m); return b(`You pointed ${name(s.items, f)} to ${name(s.items, t)}.`, `তুমি ${name(s.items, f)} থেকে ${name(s.items, t)}-এ তীর দিয়েছ।`) },
  because: (s, m) => { const [f, t] = cut(m), w = s.want.find(([k]) => k === f)?.[1]
    return w && w !== t ? t === END ? b(`NULL here would end the list too early. Every box after ${name(s.items, f)} would be lost.`, `এখানে NULL দিলে list আগেই শেষ। ${name(s.items, f)}-এর পরের সব বাক্স হারিয়ে যেত।`) : b(`After ${name(s.items, f)} comes ${name(s.items, w)}, not ${name(s.items, t)}.`, `${name(s.items, f)}-এর পরে আসে ${name(s.items, w)}, ${name(s.items, t)} নয়।`) : null },
  result: (s) => { const out: string[] = []; let k = s.next.head; while (k && k !== END && !out.includes(k)) { out.push(k); k = s.next[k] }
    return b(`Walking from head: ${out.map((x) => name(s.items, x)).join(' → ') || 'nothing'}${k === END ? ' → NULL' : k ? ` → back to ${name(s.items, k)}` : ''}.`, `[head] থেকে হাঁটলে: ${out.map((x) => name(s.items, x)).join(' → ') || 'কিছুই না'}${k === END ? ' → NULL' : k ? ` → আবার ${name(s.items, k)}` : ''}।`) },
  View: ({ s, still }) => <Sheet items={s.items} at={s.at} next={s.next} still={still} pull={() => true} />,
}

/* ---------- look for a number ---------- */
type Walk = { items: It[]; want: number; cur: number; end: '' | 'yes' | 'no' }
export const listSearch: Sim<Walk> = {
  id: 'list-search', name: b('Search', 'খোঁজা'),
  sizes: { label: b('Nodes', 'Node'), all: [4, 6, 8], def: 6 },
  goal: (s) => b(`Is ${s.want} in this list? The boxes are closed. Start at head and follow the arrows, one box at a time.`, `এই list-এ ${s.want} আছে কি? বাক্সগুলো বন্ধ। [head] থেকে শুরু করে তীর ধরে একটা একটা করে খোলো।`),
  start: (n = 6) => { const v = numbers(n + 1, 10, 95), gone = Math.random() < 0.25; return { items: v.slice(0, n).map(it), want: gone ? v[n] : v[int(1, n - 1)], cur: -1, end: '' } },
  next: (s) => { if (s.end) return null
    const x = s.items[s.cur], y = s.items[s.cur + 1]
    if (x?.v === s.want) return { move: 'found', glow: ['found'], say: b('That is it. Press "Found it".', 'এটাই। "পেয়েছি" চাপো।'), why: b(`The open box holds ${x.v}. No need to walk on.`, `খোলা বাক্সে ${x.v}। আর হাঁটার দরকার নেই।`) }
    if (!y) return { move: 'none', glow: ['none'], say: b('The next arrow shows NULL. Press "It is not here".', 'পরের তীর NULL দেখায়। "এখানে নেই" চাপো।'), why: b(`NULL means the end. Every box was checked, and ${s.want} was not there.`, `NULL মানে শেষ। সব বাক্স দেখা হয়েছে, ${s.want} নেই।`) }
    return { move: `go${y.id}`, glow: [`go${y.id}`], say: x ? b(`${x.v} is not ${s.want}. Follow the arrow and open the next box.`, `${x.v} আর ${s.want} এক নয়। তীর ধরে পরের বাক্স খোলো।`) : b('Follow head and open the first box.', '[head]-এর তীর ধরে প্রথম বাক্স খোলো।'), why: x ? b(`Only ${x.v} knew where the next box was.`, `পরের বাক্স কোথায়, সেটা শুধু ${x.v} জানত।`) : b('head is the only way into the list.', 'list-এ ঢোকার একমাত্র দরজা [head]।') } },
  apply: (s, m) => { if (m === 'found') return s.cur < 0 ? null : { ...s, end: 'yes' }; if (m === 'none') return { ...s, end: 'no' }; const y = s.items[s.cur + 1]; return y && m === `go${y.id}` ? { ...s, cur: s.cur + 1 } : null },
  tell: (s, m) => (m === 'found' ? b('You said "Found it".', 'তুমি বলেছ "পেয়েছি"।') : m === 'none' ? b('You said "It is not here".', 'তুমি বলেছ "এখানে নেই"।') : b(`You pressed box number ${s.items.findIndex((x) => m === `go${x.id}`) + 1}.`, `তুমি ${s.items.findIndex((x) => m === `go${x.id}`) + 1} নম্বর বাক্স চেপেছ।`)),
  because: (s, m) => (m.startsWith('go') && m !== listSearch.next(s)?.move ? b('A list has no index. You can only go where the arrow of the open box points.', 'list-এর কোনো index নেই। খোলা বাক্সের তীর যেখানে যায়, শুধু সেখানেই যাওয়া যায়।') : null),
  result: (s) => { const i = s.items.findIndex((x) => x.v === s.want); return i < 0 ? b(`${s.want} is not in the list. To be sure, all ${s.items.length} boxes had to be opened.`, `${s.want} list-এ নেই। নিশ্চিত হতে ${s.items.length}টা বাক্সই খুলতে হয়।`) : b(`${s.want} is in box number ${i + 1}, so it takes ${i + 1} looks.`, `${s.want} আছে ${i + 1} নম্বর বাক্সে, তাই ${i + 1} বার দেখতে হয়।`) },
  buttons: () => [{ move: 'found', label: b('Found it', 'পেয়েছি') }, { move: 'none', label: b('It is not here', 'এখানে নেই') }],
  View: ({ s, still }) => { const k = s.items.map((x) => `${x.id}`)
    return <Sheet items={s.items} at={snake(['head', ...k, END])} next={Object.fromEntries(['head', ...k].map((x, i) => [x, k[i] ?? END]))} still={still || !!s.end} press={(x) => (x === END || x === 'head' ? undefined : `go${x}`)}
      look={(x) => { const i = s.items.indexOf(x), open = i <= s.cur || !!s.end; return { label: open ? undefined : '?', gold: i === s.cur, dim: i < s.cur } }} /> },
}

/* ---------- turn every arrow around ---------- */
type Turn = { items: It[]; next: Arrows }
const turned = (s: Turn): [string, string][] => { const k = s.items.map((x) => `${x.id}`); return [...k.map((x, i) => [x, k[i - 1] ?? END] as [string, string]), ['head', k[k.length - 1]]] }
export const listReverse: Sim<Turn> = {
  id: 'list-reverse', name: b('Turn around', 'উল্টে দাও'),
  sizes: { ...nodes!, all: [3, 4, 5] },
  goal: (s) => b(`Turn the list around, so that head shows ${s.items[s.items.length - 1].v} and the walk ends at ${s.items[0].v}. No box moves. Go from left to right and turn one arrow at a time.`, `list উল্টে দাও, যেন [head] দেখায় ${s.items[s.items.length - 1].v}, আর শেষ হয় ${s.items[0].v}-এ। কোনো বাক্স নড়বে না। বাম থেকে ডানে একটা একটা করে তীর ঘোরাও।`),
  start: (n = 4) => { const items = numbers(n, 10, 95).map(it), k = items.map((x) => `${x.id}`); return { items, next: Object.fromEntries(['head', ...k].map((x, i) => [x, k[i] ?? END])) } },
  next: (s) => { const w = turned(s).find(([k, t]) => s.next[k] !== t); if (!w) return null; const [k, t] = w, A = name(s.items, k), B = name(s.items, t)
    return { move: `${k}>n${t}`, glow: [k, `n${t}`], say: b(`Turn ${A}: point it to ${B}.`, `${A} ঘোরাও: তীর দাও ${B}-এ।`), why: k === 'head' ? b(`${B} was the last box. Now the list starts there.`, `${B} ছিল শেষ বাক্স। এখন list ওখান থেকে শুরু।`) : t === END ? b(`${A} was first, so it becomes the last box. The code keeps the address of the next box in a variable, so the rest is not lost.`, `${A} ছিল প্রথম, তাই সে হবে শেষ। পরের বাক্সের ঠিকানা কোড একটা [variable]-এ রাখে, তাই বাকিটা হারায় না।`) : b(`${B} used to point to ${A}. Now ${A} points back to ${B}.`, `আগে ${B} দেখাত ${A}-কে। এখন ${A} দেখায় ${B}-কে।`) } },
  apply: (s, m) => { const [f, t] = cut(m); return !(f in s.next) || !t || f === t || s.next[f] === t || !(t === END || t in s.next) || t === 'head' ? null : { ...s, next: { ...s.next, [f]: t } } },
  tell: (s, m) => { const [f, t] = cut(m); return b(`You pointed ${name(s.items, f)} to ${name(s.items, t)}.`, `তুমি ${name(s.items, f)} থেকে ${name(s.items, t)}-এ তীর দিয়েছ।`) },
  because: (s, m) => { const [f, t] = cut(m), w = turned(s).find(([k]) => k === f); return f === 'head' && t === w?.[1] ? b('Too early. While head still shows the first box, turn the boxes first. head comes last.', 'বেশি আগে। আগে বাক্সগুলোর তীর ঘোরাও, [head] সবার শেষে।') : w?.[1] === t ? b('Go in order from the left. The code only knows the box it stands on.', 'বাম থেকে ক্রমে যাও। কোড যেখানে দাঁড়িয়ে, শুধু সেই বাক্সটাই চেনে।') : null },
  result: (s) => { const out: string[] = []; let k = s.next.head; while (k && k !== END && !out.includes(k)) { out.push(k); k = s.next[k] } return b(`Walking from head: ${out.map((x) => name(s.items, x)).join(' → ')}.`, `[head] থেকে হাঁটলে: ${out.map((x) => name(s.items, x)).join(' → ')}।`) },
  View: ({ s, still }) => { const n = s.items.length, at: Record<string, Spot> = { head: [50, 12], start: [6, 62], end: [94, 62] }; s.items.forEach((x, i) => { at[`${x.id}`] = [21 + (i * 58) / (n - 1), 62] }); return <Sheet items={s.items} at={at} next={s.next} still={still} pull={() => true} /> },
}

/* ---------- take the list apart ---------- */
type Free = { items: It[]; head: string; lost: boolean; n: number }
export const listFree: Sim<Free> = {
  id: 'list-free', name: b('Take it apart', 'খুলে ফেলো'),
  sizes: { ...nodes!, all: [2, 3, 4, 5], def: 3 },
  goal: (s) => b(`Delete the whole list, box by box from the front. First move head to the next box, then put the old box into the bin.${s.items.length ? '' : ' All done.'}`, `পুরো list মুছো, সামনে থেকে একটা একটা করে। আগে [head]-কে পরের বাক্সে নাও, তারপর পুরোনো বাক্স ঝুড়িতে ফেলো।${s.items.length ? '' : ' সব শেষ।'}`),
  start: (n = 3) => { const items = numbers(n, 10, 95).map(it); return { items, head: `${items[0].id}`, lost: false, n } },
  next: (s) => { const x = s.items[0]; if (!x || s.lost) return null; const y = s.items[1], t = y ? `${y.id}` : END, Y = y ? `${y.v}` : 'NULL'
    return s.head !== t ? { move: `head>n${t}`, glow: ['head', `n${t}`], say: b(`Unlink ${x.v}: move head to ${Y}.`, `${x.v}-এর বাঁধন খোলো: [head]-কে ${Y}-এ নাও।`), why: b(y ? `Now ${Y} and everything after it are safe, and nobody needs ${x.v} any more.` : 'head shows NULL: the list is empty now.', y ? `এখন ${Y} আর তার পরের সব নিরাপদ, ${x.v}-কে আর কারও লাগে না।` : '[head] দেখায় NULL: list এখন খালি।') }
      : { move: `box${x.id}>bin`, glow: [`box${x.id}`, 'bin'], say: b(`Put ${x.v} into the bin.`, `${x.v} ঝুড়িতে ফেলো।`), why: b(`Nothing points to ${x.v}. free() gives its memory back.`, `${x.v}-কে কেউ দেখায় না। free() তার memory ফেরত দেয়।`) } },
  apply: (s, m) => { const [f, t] = cut(m)
    if (f === 'head') return t === s.head || t === 'bin' || !(t === END || s.items.some((x) => `${x.id}` === t)) ? null : { ...s, head: t, lost: s.items.findIndex((x) => `${x.id}` === t) > 1 || (t === END && s.items.length > 1) }
    const i = s.items.findIndex((x) => `box${x.id}` === f); if (i < 0 || t !== 'bin') return null
    return { ...s, items: s.items.filter((_, j) => j !== i), lost: i > 0 || s.head === `${s.items[i].id}` } },
  tell: (s, m) => { const [f, t] = cut(m); return f === 'head' ? b(`You moved head to ${name(s.items, t)}.`, `তুমি [head]-কে ${name(s.items, t)}-এ নিয়েছ।`) : b(`You put ${name(s.items, f.replace('box', ''))} into the bin.`, `তুমি ${name(s.items, f.replace('box', ''))} ঝুড়িতে ফেলেছ।`) },
  because: (s, m) => { const [f, t] = cut(m), x = f.replace('box', ''); return f === 'head' ? b(`head jumped over boxes that were not deleted. Nobody can find them now. This is a memory leak.`, `[head] এমন বাক্স টপকে গেছে যেগুলো মোছা হয়নি। এখন কেউ আর ওদের খুঁজে পাবে না। একে বলে memory leak।`) : t === 'bin' && x === s.head ? b(`head still pointed to ${name(s.items, x)}. The way to all the other boxes was thrown away with it.`, `[head] তখনো ${name(s.items, x)}-কে দেখাচ্ছিল। বাকি সব বাক্সের পথও তার সাথে ফেলা গেছে।`) : b(`The box before it still pointed to ${name(s.items, x)}. Delete from the front.`, `আগের বাক্স তখনো ${name(s.items, x)}-কে দেখাচ্ছিল। সামনে থেকে মুছো।`) },
  result: (s) => (s.lost ? b(`The chain is broken. ${s.items.length} boxes are still in memory, and nobody can reach all of them.`, `শিকল ছিঁড়ে গেছে। ${s.items.length}টা বাক্স এখনো memory-তে, কিন্তু সবগুলোতে আর পৌঁছানো যায় না।`) : b(`All ${s.n} boxes were deleted, and head shows NULL. Nothing was lost.`, `${s.n}টা বাক্সই মোছা হয়েছে, [head] দেখায় NULL। কিছুই হারায়নি।`)),
  View: ({ s, still }) => { const n = s.items.length, k = s.items.map((x) => `${x.id}`), at: Record<string, Spot> = { head: [9, 14], end: [94, 58] }; s.items.forEach((x, i) => { at[k[i]] = [94 - (n - i) * 16.5, 58] })
    return <div><Sheet items={s.items} at={at} next={{ head: s.head, ...Object.fromEntries(k.map((x, i) => [x, k[i + 1] ?? END])) }} still={still} pull={(x) => x === 'head'} take />
      <div className={css.hand}><div className={`${css.zone} ${css.bin}`} data-to={still ? undefined : 'bin'}><T en="Bin: free()" bn="ঝুড়ি: free()" /></div></div></div> },
}
export const listGames = [listBuild, listSearch, listReverse, listFree]
