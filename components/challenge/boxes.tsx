import type { CSSProperties } from 'react'
import type { L } from '@/lib/lang'
import { b, howMany, int, places, it, numbers, pick, type It, type Sim, type ViewProps } from './engine'
import { Cube, T } from './parts'
import css from './Challenge.module.css'

/* ---------- stack and queues: a small program, one line at a time ---------- */
type Op = { t: 'push' | 'pop' | 'peek' | 'enq' | 'deq'; v?: It }
const lineOf = (o: Op) => (o.t === 'push' ? `push(${o.v!.v})` : o.t === 'enq' ? `enqueue(${o.v!.v})` : o.t === 'deq' ? 'dequeue()' : `${o.t}()`)
const goalOf = (what: L) => what
function Program({ ops, at }: { ops: Op[]; at: number }) {
  return <ol className={css.program}>{ops.map((o, i) => <li key={i} data-now={i === at || undefined} data-past={i < at || undefined}><code>{lineOf(o)}</code></li>)}</ol>
}
const FULL = { move: 'full', label: b('Overflow! No room', '[Overflow]! জায়গা নেই') }, EMPTY = { move: 'empty', label: b('Underflow! Nothing there', '[Underflow]! কিছু নেই') }

type Stack = { size: number; items: It[]; ops: Op[]; at: number }
export const stack: Sim<Stack> = {
  id: 'stack', name: b('Stack', 'Stack'),
  goal: () => goalOf(b('Be the computer. Do each line of the program with your mouse: drag the new block in, or drag a block out. Use the red buttons when a line is impossible.', 'তুমিই কম্পিউটার। প্রোগ্রামের প্রতিটা লাইন মাউস দিয়ে করো: নতুন ব্লক ভেতরে টানো, বা একটা ব্লক বের করো। লাইনটা অসম্ভব হলে লাল বোতাম চাপো।')),
  sizes: { label: places, all: [3, 4, 5, 6, 7, 8], def: 4 },
  start: (size = 4) => {
    const ops: Op[] = [], over = Math.random() < 0.55, v = numbers(size + 6)
    let n = 0
    const add = (t: Op['t']) => { ops.push(t === 'push' ? { t, v: it(v.pop()!) } : { t }); if (t === 'push') n = Math.min(size, n + 1); if (t === 'pop') n = Math.max(0, n - 1) }
    if (over) { add('push'); add('push'); add('pop'); for (let i = 0; i < size; i++) add('push'); add('peek'); add('pop'); add('pop'); add('peek') }
    else { add('push'); add('pop'); add('pop'); add('push'); add('push'); add('peek'); add('push'); add('pop'); add('pop'); add('peek'); add('push') }
    return { size, items: [], ops, at: 0 }
  },
  next: (s) => { const o = s.ops[s.at], top = s.items[s.items.length - 1]; if (!o) return null
    if (o.t === 'push') return s.items.length >= s.size ? { move: 'full', glow: ['full'], say: b(`All ${s.size} places are taken. Press Overflow.`, `${s.size}টা ঘরই ভরা। Overflow চাপো।`), why: b('The stack was full, so push has nowhere to put the block.', '[stack] ভরা ছিল, তাই push-এর ব্লক রাখার জায়গা নেই।') }
      : { move: 'new>stack', glow: ['new', 'stack'], say: b(`push: drag ${o.v!.v} into the stack.`, `push: ${o.v!.v} [stack]-এর ভেতরে টানো।`), why: b(`push(${o.v!.v}) puts the block on top.`, `push(${o.v!.v}) ব্লকটাকে সবার উপরে রাখে।`) }
    if (!top) return { move: 'empty', glow: ['empty'], say: b('The stack is empty. Press Underflow.', '[stack] খালি। Underflow চাপো।'), why: b(`The stack was empty, so ${o.t} has nothing to give.`, `[stack] খালি ছিল, তাই ${o.t} কিছু দিতে পারে না।`) }
    return o.t === 'pop' ? { move: `${top.id}>out`, glow: [`${top.id}`, 'out'], say: b(`pop: drag the top block, ${top.v}, out.`, `pop: সবার উপরের ব্লক ${top.v} বের করো।`), why: b(`Last in, first out: ${top.v} was on top.`, `যে শেষে ঢোকে, সে আগে বের হয়: ${top.v} ছিল সবার উপরে।`) }
      : { move: `${top.id}>eye`, glow: [`${top.id}`, 'eye'], say: b(`peek: show the top block, ${top.v}, to the eye. It stays in the stack.`, `peek: উপরের ব্লক ${top.v} চোখের ঘরে দেখাও। সে [stack]-এই থাকবে।`), why: b(`peek only looks at the top block, ${top.v}, and leaves it there.`, `peek শুধু উপরের ব্লক ${top.v} দেখে, সরায় না।`) } },
  apply: (s, m) => { const o = s.ops[s.at], at = s.at + 1; if (!o) return null
    if (m === 'new>stack') return o.t !== 'push' ? null : { ...s, at, items: s.items.length < s.size ? [...s.items, o.v!] : s.items }
    if (m === 'full' || m === 'empty') return { ...s, at }
    const [f, to] = m.split('>'); if (!s.items.some((x) => `${x.id}` === f) || (to !== 'out' && to !== 'eye')) return null
    return { ...s, at, items: to === 'out' ? s.items.filter((x) => `${x.id}` !== f) : s.items } },
  tell: (s, m) => { const x = s.items.find((y) => `${y.id}` === m.split('>')[0])?.v, l = lineOf(s.ops[s.at])
    return m === 'full' ? b(`${l}: you said Overflow.`, `${l}: তুমি বলেছ Overflow।`) : m === 'empty' ? b(`${l}: you said Underflow.`, `${l}: তুমি বলেছ Underflow।`) : m === 'new>stack' ? b(`${l}: you pushed the block.`, `${l}: তুমি ব্লকটা ঢুকিয়েছ।`) : m.startsWith('new') ? b(`${l}: you moved the new block to the wrong place.`, `${l}: তুমি নতুন ব্লকটা ভুল জায়গায় নিয়েছ।`) : m.endsWith('eye') ? b(`${l}: you showed ${x}.`, `${l}: তুমি ${x} দেখিয়েছ।`) : b(`${l}: you took ${x} out.`, `${l}: তুমি ${x} বের করেছ।`) },
  because: (s, m) => { const x = s.items.findIndex((y) => `${y.id}` === m.split('>')[0]); return x >= 0 && x < s.items.length - 1 ? b(`${s.items[x].v} was under other blocks. Only the top one can be reached.`, `${s.items[x].v} অন্য ব্লকের নিচে ছিল। শুধু উপরেরটাই ধরা যায়।`) : null },
  result: (s) => b(`Left in the stack, from the bottom: ${s.items.map((x) => x.v).join(', ') || 'nothing'}.`, `[stack]-এ রইল, নিচ থেকে: ${s.items.map((x) => x.v).join(', ') || 'কিছুই না'}।`),
  buttons: () => [FULL, EMPTY],
  View: ({ s, guide, still }) => { const o = s.ops[s.at]; return (
    <div className={css.machine}>
      <Program ops={s.ops} at={s.at} />
      <div className={css.scene}>
        <div className={css.tray}><T en="New block" bn="নতুন ব্লক" />{o?.t === 'push' && <Cube item={o.v!} from={still ? undefined : 'new'} />}</div>
        <div className={css.jar} data-tall={s.size > 4 || undefined} style={{ height: s.size * (s.size > 4 ? 52 : 74) + 22, '--n': s.size } as CSSProperties} data-to={still ? undefined : 'stack'}>{[...s.items].reverse().map((x, i) => <Cube key={x.id} item={x} small={s.size > 4} from={still ? undefined : `${x.id}`} tag={guide && !i ? 'top' : undefined} />)}</div>
        <div className={css.outs}><div className={css.zone} data-to={still ? undefined : 'out'}><T en="pop: take it out" bn="pop: বের করো" /></div><div className={css.zone} data-to={still ? undefined : 'eye'}><T en="peek: only look" bn="peek: শুধু দেখো" /></div></div>
      </div>
    </div>) },
}

type Queue = { ring: boolean; slots: (It | null)[]; front: number; rear: number; ops: Op[]; at: number }
const queueSim = (ring: boolean): Sim<Queue> => ({
  id: ring ? 'circular-queue' : 'queue', name: ring ? b('Circular queue', 'Circular queue') : b('Queue', 'Queue'),
  goal: (s) => goalOf(ring ? b(`Be the computer. New blocks join behind the rear, the front one leaves. After place ${s.slots.length - 1} comes place 0 again.`, `তুমিই কম্পিউটার। নতুন ব্লক [rear]-এর পেছনে বসে, [front]-এরটা বের হয়। ${s.slots.length - 1} নম্বর ঘরের পরে আবার 0 নম্বর।`)
    : b('Be the computer. New blocks join behind the rear, the front one leaves. This simple queue never goes back to place 0, even when it is free.', 'তুমিই কম্পিউটার। নতুন ব্লক [rear]-এর পেছনে বসে, [front]-এরটা বের হয়। এই সাধারণ [queue] 0 নম্বর ঘর খালি হলেও সেখানে আর ফেরে না।')),
  sizes: { label: places, all: [4, 5, 6, 7, 8], def: 5 },
  start: (SIZE = 5) => { const v = numbers(SIZE + 6), e = (): Op => ({ t: 'enq', v: it(v.pop()!) }), d: Op = { t: 'deq' }, first = Math.random() < 0.5 ? [d] : []
    return { ring, slots: Array(SIZE).fill(null), front: 0, rear: -1, at: 0, ops: ring ? [...first, ...Array.from({ length: SIZE - 2 }, e), d, e(), e(), d, e(), e(), e(), d] : [...first, ...Array.from({ length: SIZE - 3 }, e), d, e(), e(), d, e(), e(), d] } },
  next: (s) => { const o = s.ops[s.at], SIZE = s.slots.length; if (!o) return null
    const n = s.slots.filter(Boolean).length
    if (o.t === 'enq') {
      let p = ring ? (s.rear + 1) % SIZE : s.rear + 1
      for (let i = 0; s.slots[p] && i < SIZE; i++) p = ring ? (p + 1) % SIZE : p + 1
      if (ring ? n === SIZE : p >= SIZE) return { move: 'full', glow: ['full'], say: b('No place behind the rear. Press Overflow.', '[rear]-এর পেছনে জায়গা নেই। Overflow চাপো।'), why: ring ? b(`All ${SIZE} places were taken.`, `${SIZE}টা ঘরই ভরা ছিল।`) : b(`rear is at the last place, ${SIZE - 1}. ${n < SIZE ? 'The free places in front are wasted: that is the weak point of a simple queue.' : ''}`, `[rear] শেষ ঘরে, মানে ${SIZE - 1} নম্বরে। ${n < SIZE ? 'সামনের খালি ঘরগুলো নষ্ট: এটাই সাধারণ [queue]-এর দুর্বলতা।' : ''}`) }
      return { move: `new>s${p}`, glow: ['new', `s${p}`], say: b(`enqueue: put ${o.v!.v} into place ${p}.`, `enqueue: ${o.v!.v} রাখো ${p} নম্বর ঘরে।`), why: b(s.rear < 0 ? 'The queue was empty, so the first block goes to place 0.' : p <= s.rear ? `rear was at ${s.rear}, the last place. In a ring the next one is ${p}: (${s.rear} + 1) % ${SIZE} = ${(s.rear + 1) % SIZE}.` : `rear was at ${s.rear}, so the next place is ${p}.`, s.rear < 0 ? '[queue] খালি ছিল, তাই প্রথম ব্লক 0 নম্বর ঘরে।' : p <= s.rear ? `[rear] ছিল ${s.rear}-এ, শেষ ঘরে। গোল সারিতে তার পরেরটা ${p}: (${s.rear} + 1) % ${SIZE} = ${(s.rear + 1) % SIZE}।` : `[rear] ছিল ${s.rear}-এ, তাই পরের ঘর ${p}।`) }
    }
    if (!n) return { move: 'empty', glow: ['empty'], say: b('The queue is empty. Press Underflow.', '[queue] খালি। Underflow চাপো।'), why: b('Nobody was waiting, so dequeue has nothing to give.', 'কেউ অপেক্ষায় ছিল না, তাই dequeue কিছু দিতে পারে না।') }
    let f = s.front % SIZE; for (let i = 0; !s.slots[f] && i < SIZE; i++) f = (f + 1) % SIZE
    const x = s.slots[f]!
    return { move: `${x.id}>out`, glow: [`${x.id}`, 'out'], say: b(`dequeue: take out the front block, ${x.v}.`, `dequeue: সামনের ব্লক ${x.v} বের করো।`), why: b(`First in, first out: ${x.v} had waited the longest.`, `যে আগে আসে, সে আগে যায়: ${x.v} সবচেয়ে বেশি অপেক্ষা করেছে।`) } },
  apply: (s, m) => { const o = s.ops[s.at], at = s.at + 1; if (!o) return null
    if (m === 'full' || m === 'empty') return { ...s, at }
    const [f, to] = m.split('>')
    if (f === 'new') { const p = Number(to.slice(1)); if (o.t !== 'enq' || to[0] !== 's' || s.slots[p]) return null; const slots = [...s.slots]; slots[p] = o.v!; return { ...s, at, slots, rear: p } }
    const i = s.slots.findIndex((x) => x && `${x.id}` === f); if (i < 0 || to !== 'out') return null
    const slots = [...s.slots]; slots[i] = null; return { ...s, at, slots, front: i === s.front % slots.length ? s.front + 1 : s.front } },
  tell: (s, m) => { const l = lineOf(s.ops[s.at]), [f, to] = m.split('>'); const x = s.slots.find((y) => y && `${y.id}` === f)?.v
    return m === 'full' ? b(`${l}: you said Overflow.`, `${l}: তুমি বলেছ Overflow।`) : m === 'empty' ? b(`${l}: you said Underflow.`, `${l}: তুমি বলেছ Underflow।`) : to === 'out' && f === 'new' ? b(`${l}: you moved the new block to the wrong place.`, `${l}: তুমি নতুন ব্লকটা ভুল জায়গায় নিয়েছ।`) : /^s\d/.test(to) && f !== 'new' ? b(`${l}: you moved ${x} to place ${to.slice(1)}.`, `${l}: তুমি ${x}-কে ${to.slice(1)} নম্বর ঘরে সরিয়েছ।`) : f === 'new' ? b(`${l}: you used place ${to.slice(1)}.`, `${l}: তুমি ${to.slice(1)} নম্বর ঘরে রেখেছ।`) : b(`${l}: you took out ${x}.`, `${l}: তুমি ${x} বের করেছ।`) },
  result: (s) => { const a: number[] = [], SIZE = s.slots.length; for (let i = 0; i < SIZE; i++) { const x = s.slots[(s.front + i) % SIZE]; if (x) a.push(x.v) } return b(`Still waiting, from the front: ${a.join(', ') || 'nobody'}.`, `এখনো অপেক্ষায়, সামনে থেকে: ${a.join(', ') || 'কেউ না'}।`) },
  buttons: () => [FULL, EMPTY],
  View: ({ s, guide, still }) => { const o = s.ops[s.at], SIZE = s.slots.length, n = s.slots.filter(Boolean).length; return (
    <div className={css.machine}>
      <Program ops={s.ops} at={s.at} />
      <div className={css.scene}>
        <div className={css.tray}><T en="New block" bn="নতুন ব্লক" />{o?.t === 'enq' && <Cube item={o.v!} from={still ? undefined : 'new'} />}</div>
        <div className={ring ? css.ring : css.tube} data-many={SIZE > 5 || undefined}>{s.slots.map((x, i) => { const a = (i / SIZE) * Math.PI * 2 - Math.PI / 2; return (
          <div key={i} className={css.slot} data-to={still ? undefined : `s${i}`} style={ring ? { left: `${50 + Math.cos(a) * 37}%`, top: `${50 + Math.sin(a) * 37}%` } : undefined}>
            {x && <Cube item={x} small={SIZE > 5} from={still ? undefined : `${x.id}`} />}<small>{i}</small>
            {guide && n > 0 && i === s.front % SIZE && <b data-t="front">front</b>}{guide && i === s.rear && <b data-t="rear">rear</b>}
          </div>) })}</div>
        <div className={css.outs}><div className={css.zone} data-to={still ? undefined : 'out'}><T en="dequeue: out" bn="dequeue: বের করো" /></div></div>
      </div>
    </div>) },
})
export const queue = queueSim(false), circular = queueSim(true)

/* ---------- array: make room, or close the gap ---------- */
type Arr = { slots: (It | null)[]; n: number; job: 'insert' | 'delete'; at: number; fresh: It | null; dead: It | null; round: number; want: number[] }
const arrStart = (round: number, slots?: (It | null)[], n = 5, size = 8): Arr => {
  const s = slots ?? [...numbers(n).map(it), ...Array(size - n).fill(null)], job = round === 1 ? 'insert' : 'delete', at = int(1, 2), now = s.slice(0, n).map((x) => x?.v ?? 0)
  const f = job === 'insert' ? it(int(10, 95)) : null
  return { slots: s, n, job, at, fresh: f, dead: f ? null : s[at], round, want: f ? [...now.slice(0, at), f.v, ...now.slice(at)] : now.filter((_, i) => i !== at) }
}
export const array: Sim<Arr> = {
  id: 'array', name: b('Insert and delete', 'বসাও আর মুছো'),
  goal: (s) => s.job === 'insert' ? b(`Put ${s.fresh?.v ?? ''} at index ${s.at}. Nothing may be lost, so make room first: move the blocks one place to the right, one by one.`, `${s.fresh?.v ?? ''}-কে ${s.at} নম্বর [index]-এ বসাও। কিছু হারানো যাবে না, তাই আগে জায়গা করো: ব্লকগুলো একটা একটা করে ডানে সরাও।`)
    : b(`Delete the block at index ${s.at}. Then close the gap: move the others to the left, one by one.`, `${s.at} নম্বর [index]-এর ব্লকটা মুছো। তারপর ফাঁকা ঘর বন্ধ করো: বাকিগুলো একটা একটা করে বামে সরাও।`),
  sizes: { label: places, all: [5, 6, 7, 8, 9, 10], def: 8 },
  start: (size = 8) => arrStart(1, undefined, Math.max(3, size - 3), size),
  next: (s) => {
    if (s.job === 'insert') {
      if (!s.fresh) return null
      let h = -1; for (let i = s.n; i >= s.at; i--) if (!s.slots[i]) { h = i; break }
      while (h > s.at && !s.slots[h - 1]) h--
      if (h <= s.at) return { move: `new>${s.at}`, glow: ['new', `s${s.at}`], say: b(`Now index ${s.at} is free. Put ${s.fresh.v} in.`, `এখন ${s.at} নম্বর ঘর খালি। ${s.fresh.v} বসাও।`), why: b(`Index ${s.at} was free, so the new block could go in.`, `${s.at} নম্বর ঘর খালি ছিল, তাই নতুন ব্লক বসানো যেত।`) }
      return { move: `${h - 1}>${h}`, glow: [`${h - 1}`, `s${h}`], say: b(`Move ${s.slots[h - 1]!.v} from index ${h - 1} to ${h}.`, `${s.slots[h - 1]!.v}-কে ${h - 1} থেকে ${h} নম্বর ঘরে নাও।`), why: b(`Start from the right end. Only ${s.slots[h - 1]!.v} has a free place next to it, so nothing gets overwritten.`, `ডান দিক থেকে শুরু। শুধু ${s.slots[h - 1]!.v}-এর পাশে খালি ঘর আছে, তাই কিছু মুছে যায় না।`) }
    }
    const d = s.slots.findIndex((x) => x && x === s.dead)
    if (d >= 0) return { move: `${d}>out`, glow: [`${d}`, 'out'], say: b(`Throw ${s.dead!.v} into the bin.`, `${s.dead!.v} ঝুড়িতে ফেলো।`), why: b(`${s.dead!.v}, the block at index ${s.at}, is the one to delete. Counting starts at 0.`, `${s.at} নম্বর [index]-এর ব্লক, মানে ${s.dead!.v}, মুছতে হবে। গোনা শুরু 0 থেকে।`) }
    for (let h = 0; h < s.n; h++) if (!s.slots[h]) { const k = s.slots.findIndex((x, i) => i > h && x); if (k < 0) return null
      return { move: `${k}>${h}`, glow: [`${k}`, `s${h}`], say: b(`Move ${s.slots[k]!.v} from index ${k} to ${h}.`, `${s.slots[k]!.v}-কে ${k} থেকে ${h} নম্বর ঘরে নাও।`), why: b(`Index ${h} was the gap, and ${s.slots[k]!.v} is the first block behind it.`, `${h} নম্বর ঘর ছিল ফাঁকা, আর ${s.slots[k]!.v} তার ঠিক পরের ব্লক।`) } }
    return null
  },
  apply: (s, m) => { const [f, to] = m.split('>'), slots = [...s.slots]
    let n: Arr
    if (f === 'new') { const p = Number(to.replace('s', '')); if (!s.fresh || !Number.isInteger(p) || p >= slots.length) return null; slots[p] = s.fresh; n = { ...s, slots, fresh: null } }
    else { const i = Number(f); if (!slots[i]) return null
      if (to === 'out') { slots[i] = null; n = { ...s, slots } } else { const p = Number(to.replace('s', '')); if (p === i || !Number.isInteger(p)) return null; slots[p] = slots[i]; slots[i] = null; n = { ...s, slots } } }
    // the first job is done: delete something next, from a clean row
    if (s.round === 1 && s.job === 'insert' && !n.fresh) { const left = n.slots.filter((x): x is It => !!x); return arrStart(2, [...left, ...Array(slots.length - left.length).fill(null)], left.length) }
    return n },
  tell: (s, m) => { const [f, to] = m.split('>'), p = Number(to.replace('s', '')), x = f === 'new' ? s.fresh?.v : s.slots[+f]?.v; return m === 'new>out' ? b('You threw the new block away.', 'তুমি নতুন ব্লকটা ফেলে দিয়েছ।') : to === 'out' ? b(`You threw ${x} away.`, `তুমি ${x} ফেলে দিয়েছ।`) : b(`You put ${x} at index ${p}.`, `তুমি ${x}-কে ${p} নম্বর ঘরে রেখেছ।`) },
  because: (s, m) => { const [f, to] = m.split('>'), p = Number(to.replace('s', '')), old = Number.isInteger(p) ? s.slots[p] : null; return old && f !== `${p}` ? b(`${old.v} was still there. It was overwritten and is lost for ever.`, `সেখানে ${old.v} ছিল। সেটা মুছে গেছে, আর ফেরত আসবে না।`) : null },
  result: (s) => { const a = s.slots.filter(Boolean).map((x) => x!.v); return b(`The row at the end: ${a.join(', ')}.`, `শেষে সারিটা: ${a.join(', ')}।`) },
  View: ({ s, still }) => (
    <div className={css.quick}>
      <div className={css.hand}>{s.fresh && <Cube item={s.fresh} from={still ? undefined : 'new'} gold />}{s.job === 'delete' && <div className={`${css.zone} ${css.bin}`} data-to={still ? undefined : 'out'}><T en="Bin" bn="ঝুড়ি" /></div>}</div>
      <div className={css.tube} data-many={s.slots.length > 8 || undefined}>{s.slots.map((x, i) => <div key={i} className={css.slot} data-to={still ? undefined : `s${i}`} data-aim={i === s.at || undefined}>{x && <Cube item={x} from={still ? undefined : `${i}`} />}<small>{i}</small></div>)}</div>
    </div>),
}
array.ok = (s, m) => array.next(s)?.move === m.replace('>s', '>')

/* ---------- binary search: middle, then throw half away ---------- */
type Find = { a: It[]; lo: number; hi: number; mid: number | null; want: number; looks: number; end: '' | 'yes' | 'no' }
export const search: Sim<Find> = {
  id: 'search', name: b('Binary search', 'Binary search'),
  goal: (s) => b(`Find ${s.want} with as few looks as possible. Open the middle block of the bright part, then throw away the half that can't hold it.`, `যত কম দেখে পারো ${s.want} খুঁজে বের করো। উজ্জ্বল অংশের মাঝের ব্লকটা খোলো, তারপর যে অর্ধেকে থাকতেই পারে না সেটা ফেলে দাও।`),
  sizes: { label: howMany, all: [7, 15, 31], def: 15 },
  start: (n = 15) => { const a = numbers(n, 2, 98).sort((x, y) => x - y).map(it); let i = int(0, n - 1); if (i === (n - 1) / 2) i++; return { a, lo: 0, hi: n - 1, mid: null, want: Math.random() < 0.2 ? a[i].v + (a[i + 1]?.v === a[i].v + 1 ? 0.5 : 1) : a[i].v, looks: 0, end: '' } },
  next: (s) => { if (s.end) return null
    if (s.mid === null) { if (s.lo > s.hi) return { move: 'none', glow: ['none'], say: b('Nothing is left. Press "It is not here".', 'কিছুই বাকি নেই। "এখানে নেই" চাপো।'), why: b('Every block was thrown away, so the number is not in the row.', 'সব ব্লক বাদ গেছে, তাই সংখ্যাটা সারিতে নেই।') }
      const m = Math.floor((s.lo + s.hi) / 2); return { move: `open${m}`, glow: [`open${m}`], say: b(`Open the middle: (${s.lo} + ${s.hi}) / 2, so index ${m}.`, `মাঝেরটা খোলো: (${s.lo} + ${s.hi}) / 2, মানে ${m} নম্বর।`), why: b(`The bright part went from ${s.lo} to ${s.hi}. Its middle is index ${m}.`, `উজ্জ্বল অংশ ছিল ${s.lo} থেকে ${s.hi}। তার মাঝ হলো ${m} নম্বর।`) } }
    const v = s.a[s.mid].v
    return v === s.want ? { move: 'found', glow: ['found'], say: b('That is it! Press "Found it".', 'এটাই! "পেয়েছি" চাপো।'), why: b(`The open block was ${v}, the number you wanted.`, `খোলা ব্লকটা ছিল ${v}, যেটা খুঁজছিলে।`) }
      : v < s.want ? { move: 'cutL', glow: ['cutL'], say: b(`${v} is too small. Throw away the left half.`, `${v} ছোট। বামের অর্ধেক ফেলে দাও।`), why: b(`${v} is smaller than ${s.want}, so everything left of it is too small as well.`, `${v} ছোট, তাই তার বামের সবগুলোও ${s.want}-এর চেয়ে ছোট।`) }
      : { move: 'cutR', glow: ['cutR'], say: b(`${v} is too big. Throw away the right half.`, `${v} বড়। ডানের অর্ধেক ফেলে দাও।`), why: b(`${v} is bigger than ${s.want}, so everything right of it is too big as well.`, `${v} বড়, তাই তার ডানের সবগুলোও ${s.want}-এর চেয়ে বড়।`) } },
  apply: (s, m) => {
    if (m.startsWith('open')) { const i = Number(m.slice(4)); return s.mid !== null || i < s.lo || i > s.hi ? null : { ...s, mid: i, looks: s.looks + 1 } }
    if (m === 'none') return { ...s, end: 'no' }
    if (s.mid === null) return null
    return m === 'found' ? { ...s, end: 'yes' } : m === 'cutL' ? { ...s, lo: s.mid + 1, mid: null } : { ...s, hi: s.mid - 1, mid: null } },
  tell: (s, m) => (m.startsWith('open') ? b(`You opened index ${m.slice(4)}.`, `তুমি ${m.slice(4)} নম্বর খুলেছ।`) : m === 'found' ? b('You said "Found it".', 'তুমি বলেছ "পেয়েছি"।') : m === 'none' ? b('You said "It is not here".', 'তুমি বলেছ "এখানে নেই"।') : m === 'cutL' ? b('You threw away the left half.', 'তুমি বামের অর্ধেক ফেলেছ।') : b('You threw away the right half.', 'তুমি ডানের অর্ধেক ফেলেছ।')),
  result: (s) => { const i = s.a.findIndex((x) => x.v === s.want); return b(`${s.want} is ${i < 0 ? 'not in the row' : `at index ${i}`}. You needed ${s.looks} looks; one by one from the left it would take ${i < 0 ? s.a.length : i + 1}.`, `${s.want} ${i < 0 ? 'সারিতে নেই' : `আছে ${i} নম্বর ঘরে`}। তুমি দেখেছ ${s.looks} বার; বাম থেকে একটা একটা করে দেখলে লাগত ${i < 0 ? s.a.length : i + 1} বার।`) },
  buttons: () => [{ move: 'cutL', label: b('Too small: throw the left half', 'ছোট: বামের অর্ধেক ফেলো') }, { move: 'cutR', label: b('Too big: throw the right half', 'বড়: ডানের অর্ধেক ফেলো') }, { move: 'found', label: b('Found it', 'পেয়েছি') }, { move: 'none', label: b('It is not here', 'এখানে নেই') }],
  View: ({ s, still }) => (
    <div className={css.doors} data-many={s.a.length > 15 || undefined}>{s.a.map((x, i) => { const on = i >= s.lo && i <= s.hi, show = i === s.mid || still || !on || !!s.end; return (
      <div key={x.id}><button type="button" data-press={still || s.end ? undefined : `open${i}`} className={css.door} data-off={!on || undefined} data-open={i === s.mid || undefined} disabled={!on || still}>{show ? x.v : '?'}</button><small>{i}</small></div>) })}</div>),
}

/* ---------- Tower of Hanoi ---------- */
type Hanoi = { pegs: number[][]; n: number; moves: number }
const PEG = ['A', 'B', 'C'], DISK = [['#ff9ac2', '#d63d78'], ['#ffd37a', '#df8a0c'], ['#6fe3b4', '#12936a'], ['#6fe0f5', '#0e93b4'], ['#7aa0ff', '#3f5fe0'], ['#a98bff', '#6d3be0'], ['#ff9d8a', '#d1452b'], ['#c0e36f', '#5f8f12']]
const where = (p: number[][], d: number) => p.findIndex((x) => x.includes(d))
function best(p: number[][], n: number, goal: number): [number, number] | null {
  for (let d = n; d > 0; d--) { const at = where(p, d); if (at === goal) continue; const spare = 3 - at - goal; return best(p, d - 1, spare) ?? [at, goal] }
  return null
}
const far = (p: number[][], n: number, goal: number): number => { for (let d = n; d > 0; d--) { const at = where(p, d); if (at !== goal) return far(p, d - 1, 3 - at - goal) + 2 ** (d - 1) } return 0 }
export const hanoi: Sim<Hanoi> = {
  id: 'hanoi', name: b('Tower of Hanoi', 'Tower of Hanoi'),
  goal: (s) => b(`Bring the whole tower to C. One disk at a time, and never a big disk on a small one. The best way needs ${2 ** s.n - 1} moves.`, `পুরো টাওয়ার C-তে নাও। একবারে একটা চাকতি, আর ছোটর উপর বড় কখনো নয়। সবচেয়ে ভালো উপায়ে লাগে ${2 ** s.n - 1} চাল।`),
  sizes: { label: b('Disks', 'চাকতি'), all: [3, 4, 5, 6, 7, 8], def: 3 },
  start: (n = 3) => ({ pegs: [Array.from({ length: n }, (_, i) => n - i), [], []], n, moves: 0 }),
  next: (s) => { const m = best(s.pegs, s.n, 2); if (!m) return null; const d = s.pegs[m[0]][s.pegs[m[0]].length - 1], big = [...Array(s.n)].map((_, i) => s.n - i).find((x) => where(s.pegs, x) !== 2)!
    return { move: `${m[0]}>${m[1]}`, glow: [`${m[0]}`, `p${m[1]}`], say: b(`Move disk ${d} from ${PEG[m[0]]} to ${PEG[m[1]]}.`, `${d} নম্বর চাকতি ${PEG[m[0]]} থেকে ${PEG[m[1]]}-তে নাও।`), why: d === big ? b(`Disk ${d} was free and could go straight to C.`, `${d} নম্বর চাকতি খোলা ছিল, সোজা C-তে যেতে পারত।`) : b(`Disk ${big} has to reach C next, so the smaller ones must wait on the other peg.`, `এরপর ${big} নম্বর চাকতিকে C-তে নিতে হবে, তাই ছোটগুলো অন্য খুঁটিতে অপেক্ষা করবে।`) } },
  ok: (s, m) => { const y = hanoi.apply(s, m); return !!y && far(y.pegs, s.n, 2) === far(s.pegs, s.n, 2) - 1 },
  apply: (s, m) => { const [f, to] = m.replace('p', '').split('>').map(Number), d = s.pegs[f]?.[s.pegs[f].length - 1], t = s.pegs[to]; if (!d || !t || f === to || (t.length && t[t.length - 1] < d)) return null; return { ...s, moves: s.moves + 1, pegs: s.pegs.map((p, i) => (i === f ? p.slice(0, -1) : i === to ? [...p, d] : p)) } },
  tell: (s, m) => { const [f, to] = m.replace('p', '').split('>').map(Number), d = s.pegs[f]?.[s.pegs[f].length - 1]; return b(`You ${hanoi.apply(s, m) ? 'moved' : 'tried to move'} disk ${d} from ${PEG[f]} to ${PEG[to]}.`, `তুমি ${d} নম্বর চাকতি ${PEG[f]} থেকে ${PEG[to]}-তে ${hanoi.apply(s, m) ? 'নিয়েছ' : 'নিতে চেয়েছ'}।`) },
  because: (s, m) => { const [f, to] = m.replace('p', '').split('>').map(Number), d = s.pegs[f]?.[s.pegs[f].length - 1], t = s.pegs[to]?.[s.pegs[to].length - 1]; return t && t < d ? b(`Disk ${d} is bigger than disk ${t}. A big disk may never sit on a small one.`, `${d} নম্বর চাকতি ${t} নম্বরের চেয়ে বড়। ছোটর উপর বড় রাখা যায় না।`) : hanoi.apply(s, m) ? b('That move is allowed, but it takes you away from the goal.', 'এই চাল দেওয়া যায়, কিন্তু লক্ষ্য থেকে দূরে নিয়ে যায়।') : null },
  result: (s) => b(`You used ${s.moves} moves. The best way needs ${2 ** s.n - 1}.`, `তোমার লেগেছে ${s.moves} চাল। সবচেয়ে ভালো উপায়ে লাগে ${2 ** s.n - 1}।`),
  View: ({ s, still }: ViewProps<Hanoi>) => (
    <div className={css.pegs}>{s.pegs.map((p, i) => <div key={i} data-to={still ? undefined : `p${i}`} className={css.peg}><div>{[...p].reverse().map((d, k) => { const c = DISK[d - 1], st = { '--a': c[0], '--z': c[1], width: `${30 + (d * 66) / s.n}%`, height: `min(40px, ${Math.floor(208 / s.n)}px)`, fontSize: s.n > 5 ? 16 : undefined } as React.CSSProperties
      return !k && !still ? <button key={d} type="button" className={css.disk} style={st} data-from={`${i}`} data-key={`d${d}`}>{d}</button> : <span key={d} className={css.disk} style={st} data-key={`d${d}`}>{d}</span> })}</div><strong>{PEG[i]}</strong></div>)}</div>),
}
