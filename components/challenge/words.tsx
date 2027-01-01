import { b, int, it, levels, numbers, pick, type It, type Sim } from './engine'
import { Cube, T } from './parts'
import type { CSSProperties } from 'react'
import css from './Challenge.module.css'

// Real jobs for a stack and a queue: check brackets, turn a word around, pass the ball.

type Letter = It & { t: string }
const letters = (w: string): Letter[] => [...w].map((t, i) => ({ ...it((t.charCodeAt(0) * 17 + i) % 99), t }))
const Jar = ({ items, still, guide }: { items: Letter[]; still?: boolean; guide: boolean }) => (
  <div className={css.jar} data-tall style={{ height: Math.max(4, items.length) * 52 + 22, '--n': Math.max(4, items.length) } as CSSProperties} data-to={still ? undefined : 'stack'}>{[...items].reverse().map((x, i) => <Cube key={x.id} item={x} label={x.t} small from={still ? undefined : `${x.id}`} tag={guide && !i ? 'top' : undefined} />)}</div>)

/* ---------- do the brackets fit? ---------- */
const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
const LINES = [['(a+b)', '{x}[1]', '(a[0]', 'f(a)]', '(a]'], ['{a[(i)]}', '(a[i)]', 'f(g(x))', '{[1](b)}', '((a+b)'], ['{f(a[0]);g()}', 'if(a[(i]){x}', '{[(a+b)*c]-d}', '(a{b[2]d}e))', '[(a)(b){3}]']]
type Br = { all: Letter[]; at: number; st: Letter[]; end: '' | 'good' | 'bad' }
const fits = (w: string) => { const s: string[] = []; for (const c of w) { if ('([{'.includes(c)) s.push(c); else if (PAIR[c] && s.pop() !== PAIR[c]) return false } return !s.length }
export const brackets: Sim<Br> = {
  id: 'brackets', name: b('Check brackets', 'বন্ধনী মেলাও'), sizes: levels,
  goal: () => b('Do the brackets fit? Push every opening bracket. At a closing one, look at the top: if it is the partner, pop it. This is how a compiler finds a missing bracket.', 'বন্ধনীগুলো কি মেলে? খোলা বন্ধনী হলে [push] করো। বন্ধ হলে উপরেরটা দেখো: জোড়া মিললে [pop] করো। compiler এভাবেই হারানো বন্ধনী ধরে।'),
  start: (n = 1) => ({ all: letters(pick(LINES[n - 1])), at: 0, st: [], end: '' }),
  next: (s) => { if (s.end) return null
    let i = s.at; while (s.all[i] && !'()[]{}'.includes(s.all[i].t)) i++
    const x = s.all[i], top = s.st[s.st.length - 1]
    if (!x) return top ? { move: 'bad', glow: ['bad'], say: b(`The line is over, but ${top.t} still waits. Press "They don't fit".`, `লাইন শেষ, কিন্তু ${top.t} এখনো অপেক্ষায়। "মেলে না" চাপো।`), why: b(`${top.t} was opened and never closed.`, `${top.t} খোলা হয়েছিল, বন্ধ হয়নি।`) }
      : { move: 'good', glow: ['good'], say: b('The line is over and the stack is empty. Press "They fit".', 'লাইন শেষ আর [stack] খালি। "সব মেলে" চাপো।'), why: b('Every bracket found its partner.', 'সব বন্ধনী নিজের জোড়া পেয়েছে।') }
    if ('([{'.includes(x.t)) return { move: `${x.id}>stack`, glow: [`${x.id}`, 'stack'], say: b(`${x.t} opens. Push it.`, `${x.t} খোলে। [push] করো।`), why: b(`${x.t} waits on the stack for its partner.`, `${x.t} [stack]-এ জোড়ার জন্য অপেক্ষা করে।`) }
    if (top && top.t === PAIR[x.t]) return { move: 'pop', glow: ['pop'], say: b(`${x.t} closes, and ${top.t} is on top. They are partners: pop.`, `${x.t} বন্ধ করে, আর উপরে আছে ${top.t}। জোড়া মিলেছে: [pop]।`), why: b(`${top.t} and ${x.t} fit. The last one opened is the first one closed.`, `${top.t} আর ${x.t} মেলে। শেষে যেটা খোলে, আগে সেটাই বন্ধ হয়।`) }
    return { move: 'bad', glow: ['bad'], say: top ? b(`${x.t} closes, but ${top.t} is on top. Press "They don't fit".`, `${x.t} বন্ধ করে, কিন্তু উপরে ${top.t}। "মেলে না" চাপো।`) : b(`${x.t} closes, but the stack is empty. Press "They don't fit".`, `${x.t} বন্ধ করে, কিন্তু [stack] খালি। "মেলে না" চাপো।`), why: top ? b(`${x.t} can't close ${top.t}.`, `${x.t} দিয়ে ${top.t} বন্ধ হয় না।`) : b(`${x.t} had nothing to close.`, `${x.t}-এর বন্ধ করার মতো কিছু ছিল না।`) } },
  apply: (s, m) => { let i = s.at; while (s.all[i] && !'()[]{}'.includes(s.all[i].t)) i++
    if (m === 'good' || m === 'bad') return { ...s, end: m }
    if (m === 'pop') return s.st.length && s.all[i] ? { ...s, at: i + 1, st: s.st.slice(0, -1) } : null
    return s.all[i] && m === `${s.all[i].id}>stack` ? { ...s, at: i + 1, st: [...s.st, s.all[i]] } : null },
  tell: (s, m) => { const x = s.all.slice(s.at).find((y) => '()[]{}'.includes(y.t)); return m === 'pop' ? b(`At ${x?.t ?? 'the end'} you popped.`, `${x?.t ?? 'শেষে'} এলে তুমি [pop] করেছ।`) : m === 'good' ? b('You said "They fit".', 'তুমি বলেছ "সব মেলে"।') : m === 'bad' ? b('You said "They don\'t fit".', 'তুমি বলেছ "মেলে না"।') : m === `${x?.id}>stack` ? b(`You pushed ${x!.t}.`, `তুমি ${x!.t} [push] করেছ।`) : b('You moved a bracket from inside the stack.', 'তুমি [stack]-এর ভেতরের বন্ধনী সরিয়েছ।') },
  because: (s, m) => { const n = brackets.next(s); return m === 'good' && s.st.length ? b('Something was still open on the stack.', '[stack]-এ তখনো খোলা বন্ধনী ছিল।') : m.endsWith('>stack') && n?.move === 'pop' ? b('Closing brackets are never pushed. They only look for a partner.', 'বন্ধ বন্ধনী কখনো [push] হয় না। সে শুধু জোড়া খোঁজে।') : null },
  result: (s) => { const w = s.all.map((x) => x.t).join(''); return fits(w) ? b(`${w} is right: every bracket has its partner.`, `${w} ঠিক আছে: সব বন্ধনীর জোড়া আছে।`) : b(`${w} is broken. A compiler would show an error here.`, `${w} ভুল। compiler এখানে [error] দেখাবে।`) },
  buttons: () => [{ move: 'pop', label: b('Partner on top: pop', 'উপরে জোড়া: pop') }, { move: 'bad', label: b("They don't fit", 'মেলে না') }, { move: 'good', label: b('They fit', 'সব মেলে') }],
  View: ({ s, guide, still }) => { let i = s.at; while (s.all[i] && !'()[]{}'.includes(s.all[i].t)) i++
    return <div className={css.scene}><div className={css.hand} style={{ maxWidth: 420 }}>{s.all.map((x, k) => '()[]{}'.includes(x.t) ? <Cube key={x.id} item={s.st.includes(x) ? { ...x, id: -x.id } : x} label={x.t} small gold={k === i && !s.end} dim={k < i} from={!still && k === i && !s.end ? `${x.id}` : undefined} /> : <span key={x.id} style={{ fontSize: 24, fontWeight: 700, opacity: k < i ? 0.45 : 1 }}>{x.t}</span>)}</div><Jar items={s.st} still={still} guide={guide} /></div> },
}

/* ---------- turn a word around ---------- */
const WORDS = [['CAT', 'PEN', 'DOG'], ['STACK', 'QUEUE', 'DHAKA'], ['SCHOOL', 'PYTHON', 'MEMORY']]
type Rv = { left: Letter[]; st: Letter[]; out: Letter[]; w: string }
export const reverseWord: Sim<Rv> = {
  id: 'reverse-word', name: b('Turn a word around', 'শব্দ উল্টাও'), sizes: levels,
  goal: (s) => b(`Turn ${s.w} around with a stack. First push all letters from the left. Then pop them, one by one.`, `[stack] দিয়ে ${s.w} উল্টাও। আগে বাম থেকে সব অক্ষর [push] করো। তারপর একটা একটা করে [pop]।`),
  start: (n = 1) => { const w = pick(WORDS[n - 1]); return { left: letters(w), st: [], out: [], w } },
  next: (s) => { const x = s.left[0], y = s.st[s.st.length - 1]
    if (x) return { move: `${x.id}>stack`, glow: [`${x.id}`, 'stack'], say: b(`Push ${x.t}.`, `${x.t} [push] করো।`), why: b(`${x.t} lies on top now.`, `${x.t} এখন সবার উপরে।`) }
    return y ? { move: `${y.id}>out`, glow: [`${y.id}`, 'out'], say: b(`Pop ${y.t} and put it down.`, `${y.t} [pop] করে নিচে রাখো।`), why: b(`${y.t} came last, so it leaves first.`, `${y.t} শেষে এসেছে, তাই আগে যায়।`) } : null },
  apply: (s, m) => { const [f, t] = m.split('>'), x = s.left[0], y = s.st[s.st.length - 1]
    if (t === 'stack') return x && f === `${x.id}` ? { ...s, left: s.left.slice(1), st: [...s.st, x] } : null
    return t === 'out' && y && f === `${y.id}` ? { ...s, st: s.st.slice(0, -1), out: [...s.out, y] } : null },
  tell: (s, m) => { const [f, t] = m.split('>'), x = [...s.left, ...s.st].find((y) => `${y.id}` === f); return t === 'out' ? b(`You took ${x?.t ?? 'a letter'} out.`, `তুমি ${x?.t ?? 'একটা অক্ষর'} বের করেছ।`) : b(`You moved ${x?.t ?? 'a letter'} to the stack.`, `তুমি ${x?.t ?? 'একটা অক্ষর'} [stack]-এ নিয়েছ।`) },
  because: (s, m) => { const [f, t] = m.split('>'); return t === 'out' && s.left.length && f === `${s.st[s.st.length - 1]?.id}` ? b('Too early. Letters were still waiting, so the word comes out in the wrong order.', 'বেশি আগে। তখনো অক্ষর বাকি ছিল, তাই শব্দটা ভুল ক্রমে বের হবে।') : s.st.slice(0, -1).some((x) => `${x.id}` === f) ? b('Only the top letter can move.', 'শুধু উপরের অক্ষরটাই নড়তে পারে।') : b('Take the letters in order, from the left.', 'বাম থেকে ক্রমে অক্ষর নাও।') },
  result: (s) => { const o = s.out.map((x) => x.t).join(''); return b(`${s.w} became ${o || 'nothing'}.`, `${s.w} হয়ে গেল ${o || 'কিছুই না'}।`) },
  View: ({ s, guide, still }) => (
    <div className={css.scene}>
      <div className={css.hand} style={{ width: 'min(100%, 260px)' }}>{s.left.map((x) => <Cube key={x.id} item={x} label={x.t} small from={still ? undefined : `${x.id}`} />)}</div>
      <Jar items={s.st} still={still} guide={guide} />
      <div className={css.outs}><div className={css.zone} data-to={still ? undefined : 'out'}><T en="Out" bn="বাইরে" />{s.out.map((x) => <Cube key={x.id} item={x} label={x.t} small />)}</div></div>
    </div>),
}

/* ---------- pass the ball: a queue that goes round ---------- */
type Pass = { q: It[]; out: It[]; k: number; c: number }
export const passBall: Sim<Pass> = {
  id: 'pass-ball', name: b('Pass the ball', 'বল পাস'),
  sizes: { label: b('Players', 'খেলোয়াড়'), all: [4, 5, 6, 7], def: 5 },
  goal: (s) => b(`The players stand in a queue. ${s.k} times, the one at the front goes to the rear. The next one at the front is out. Go on until one player is left.`, `খেলোয়াড়রা [queue]-তে দাঁড়িয়ে। ${s.k} বার সামনের জন পেছনে যায়। তারপর যে সামনে, সে আউট। একজন থাকা পর্যন্ত চলবে।`),
  start: (n = 5) => ({ q: numbers(n, 1, 99).map(it), out: [], k: int(1, 2), c: 0 }),
  next: (s) => { const x = s.q[0]; if (s.q.length < 2) return null
    return s.c < s.k ? { move: `${x.id}>rear`, glow: [`${x.id}`, 'rear'], say: b(`Pass ${s.c + 1} of ${s.k}: ${x.v} goes to the rear.`, `${s.k}টার মধ্যে ${s.c + 1} নম্বর পাস: ${x.v} পেছনে যায়।`), why: b(`dequeue ${x.v}, then enqueue ${x.v} again.`, `${x.v} dequeue, তারপর আবার enqueue।`) }
      : { move: `${x.id}>out`, glow: [`${x.id}`, 'out'], say: b(`After ${s.k} passes ${x.v} is at the front. ${x.v} is out.`, `${s.k} পাসের পর সামনে ${x.v}। ${x.v} আউট।`), why: b(`${x.v} left the queue for good. Counting starts again.`, `${x.v} একেবারে বেরিয়ে গেল। গোনা আবার শুরু।`) } },
  apply: (s, m) => { const [f, t] = m.split('>'), x = s.q[0]; if (!x || f !== `${x.id}`) return null; const q = s.q.slice(1); return t === 'rear' ? { ...s, q: [...q, x], c: s.c + 1 } : t === 'out' ? { ...s, q, out: [...s.out, x], c: 0 } : null },
  tell: (s, m) => { const [f, t] = m.split('>'), v = s.q.find((x) => `${x.id}` === f)?.v ?? '?'; return t === 'out' ? b(`You sent ${v} out.`, `তুমি ${v}-কে আউট করেছ।`) : b(`You sent ${v} to the rear.`, `তুমি ${v}-কে পেছনে পাঠিয়েছ।`) },
  because: (s, m) => { const [f, t] = m.split('>'); return f !== `${s.q[0]?.id}` ? b('Only the one at the front can leave a queue.', '[queue] থেকে শুধু সামনের জন বের হতে পারে।') : t === 'out' ? b(`Only ${s.c} of ${s.k} passes were done.`, `${s.k}টার মধ্যে মাত্র ${s.c}টা পাস হয়েছিল।`) : b(`${s.k} passes were done already. This one had to go out.`, `${s.k}টা পাস আগেই হয়ে গেছে। এবার আউট হওয়ার কথা।`) },
  result: (s) => b(`${s.q.map((x) => x.v).join(', ')} wins. Out, in this order: ${s.out.map((x) => x.v).join(', ') || 'nobody'}.`, `${s.q.map((x) => x.v).join(', ')} জিতেছে। আউটের ক্রম: ${s.out.map((x) => x.v).join(', ') || 'কেউ না'}।`),
  View: ({ s, still }) => (
    <div className={css.quick}>
      <div className={css.hand} style={{ gap: 16 }}><div className={css.tube} style={{ marginTop: 26 }}>{s.q.map((x, i) => <div key={x.id} className={css.slot}>{!i && <b>front</b>}<Cube item={x} small={s.q.length > 5} from={still ? undefined : `${x.id}`} /></div>)}</div></div>
      <div className={css.zones}><div className={css.zone} data-to={still ? undefined : 'out'}><T en="Out" bn="আউট" />{s.out.map((x) => <Cube key={x.id} item={x} small dim />)}</div><div className={css.zone} data-to={still ? undefined : 'rear'}><T en="Go to the rear" bn="পেছনে যাও" /></div></div>
    </div>),
}
