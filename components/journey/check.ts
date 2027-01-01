import type { L } from '@/lib/lang'
import { firstDifference, sameOutput } from '@/lib/py'
import { JOURNEYS, type JourneyId } from './tracks'

export type Task = { answer: string; stdin?: string[][]; must?: { re: string; say: L }[]; free?: boolean }
export type Verdict = { ok: boolean; screen: string; say: L; line?: number | null; want?: string; typed?: string[] }

/** Runs the student's program and a correct one with the same input, and says what is different. */
export async function checkCode(code: string, t: Task, lang: JourneyId = 'python'): Promise<Verdict> {
  if (!code.trim()) return { ok: false, screen: '', say: { en: 'The editor is empty. Write your code first.', bn: 'এখনো কিছু লেখা হয়নি। আগে কোড লেখো।' } }
  const { run, explain } = JOURNEYS[lang]
  let first = ''
  for (const typed of t.stdin ?? [[]]) {
    const mine = await run(code, typed)
    first ||= mine.screen
    if (mine.error) return { ok: false, screen: mine.screen, say: explain(mine.error), line: mine.error.line, typed }
    if (t.free) { if (!mine.out.trim()) return { ok: false, screen: mine.screen, say: { en: 'Nothing was printed yet.', bn: 'এখনো কিছু print হয়নি।' } }; continue }
    const right = await run(t.answer, typed)
    if (sameOutput(mine.out, right.out)) continue
    const d = firstDifference(right.out, mine.out)!, q = (s: string) => `\`${s.trim() ? s : '␣'}\``
    const when = typed.length ? { en: `When the input is ${typed.join(', ')}: `, bn: `[input] যখন ${typed.join(', ')}: ` } : { en: '', bn: '' }
    const say: L = d.got === null ? { en: `line ${d.line} is missing. It should be ${q(d.want ?? '')}.`, bn: `${d.line} নম্বর লাইনটা নেই। হওয়ার কথা ${q(d.want ?? '')}।` }
      : d.want === null ? { en: `there is one line too many: ${q(d.got)}.`, bn: `একটা লাইন বেশি: ${q(d.got)}।` }
      : d.want.toLowerCase() === d.got.toLowerCase() ? { en: `almost. Look at big and small letters: ${q(d.want)}, not ${q(d.got)}.`, bn: `প্রায় ঠিক। বড় হাতের আর ছোট হাতের অক্ষর দেখো: ${q(d.want)}, ${q(d.got)} নয়।` }
      : { en: `line ${d.line} should be ${q(d.want)}, but yours is ${q(d.got)}.`, bn: `${d.line} নম্বর লাইন হওয়ার কথা ${q(d.want)}, তোমারটা ${q(d.got)}।` }
    const en = when.en + say.en
    return { ok: false, screen: mine.screen, say: { en: en[0].toUpperCase() + en.slice(1), bn: when.bn + say.bn }, want: right.screen, typed }
  }
  const clean = lang === 'c' ? code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '') : code.replace(/#.*$/gm, '')
  for (const m of t.must ?? []) if (!new RegExp(m.re).test(clean)) return { ok: false, screen: first, say: m.say }
  return { ok: true, screen: first, say: { en: 'Correct.', bn: 'একদম ঠিক।' } }
}
