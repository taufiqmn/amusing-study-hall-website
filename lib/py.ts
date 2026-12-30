'use client'

// Real Python running inside the page (Skulpt, public/py.js). It answers at once and needs
// no server, so the journey and the practice game can check code as fast as people write it.

export type PyError = { type: string; line: number | null; text: string }
export type PyResult = { out: string; screen: string; error: PyError | null }

type SkType = {
  configure(o: Record<string, unknown>): void; python3: unknown; builtinFiles: { files: Record<string, string> }
  importMainWithBody(n: string, d: boolean, c: string, s: boolean): unknown; misceval: { asyncToPromise(f: () => unknown): Promise<unknown> }
}
const sk = () => (window as unknown as { Sk?: SkType }).Sk

let loading: Promise<void> | null = null
export const loadPython = () => (loading ??= new Promise<void>((ok, no) => {
  if (sk()) { ok(); return }
  const s = document.createElement('script')
  s.src = '/py.js'
  s.onload = () => ok()
  s.onerror = () => { loading = null; s.remove(); no(new Error('Python did not load')) }
  document.head.append(s)
}))

export function readError(raw: string): PyError {
  const m = raw.match(/^(\w+): ([\s\S]*?)(?: on line (\d+))?\s*$/)
  return m ? { type: m[1], text: m[2], line: m[3] ? Number(m[3]) : null } : { type: 'Error', text: raw, line: null }
}

/** out = only what print() wrote. screen = the same with input() questions and typed answers, like a real terminal. */
export async function runPython(code: string, stdin: string[] = []): Promise<PyResult> {
  await loadPython()
  const S = sk()!, typed = [...stdin]
  let out = '', screen = '', short = false
  S.configure({
    output: (t: string) => { if (out.length < 20000) { out += t; screen += t } },
    inputfun: (ask: string) => { if (!typed.length) { short = true; throw new Error('EOFError: the program asked for more input than it was given') } const v = typed.shift()!; screen += `${ask ?? ''}${v}\n`; return v },
    inputfunTakesPrompt: true, __future__: S.python3, execLimit: 2500,
    read: (f: string) => { const x = S.builtinFiles.files[f]; if (x === undefined) throw new Error(`File not found: ${f}`); return x },
  })
  try {
    await S.misceval.asyncToPromise(() => S.importMainWithBody('<stdin>', false, code.replace(/\t/g, '    ').replace(/\r/g, ''), true))
    return { out, screen, error: null }
  } catch (e) {
    return { out, screen, error: short ? { type: 'EOFError', text: 'the program asked for more input than it was given', line: null } : readError(String(e)) }
  }
}

/** what the error means, for somebody on their first day */
export function explainError(e: PyError): { en: string; bn: string } {
  const at = e.line ? { en: `Line ${e.line}: `, bn: `লাইন ${e.line}: ` } : { en: '', bn: '' }
  const say = (en: string, bn: string) => ({ en: at.en + en, bn: at.bn + bn })
  if (e.type === 'NameError') { const n = e.text.match(/'(.+?)'/)?.[1] ?? '?'; return say(`Python does not know the name ${n}. Is it spelled right? If it is text, put quotes around it.`, `Python ${n} নামটা চেনে না। বানান ঠিক আছে? এটা যদি লেখা হয়, তবে দুই পাশে " " দাও।`) }
  if (/Indentation/.test(e.type) || (e.type === 'SyntaxError' && /indent/i.test(e.text))) return say('Check the spaces at the start of the line. Lines inside if, for or def need 4 spaces.', 'লাইনের শুরুর ফাঁকা জায়গা দেখো। if, for বা def-এর ভেতরের লাইনে ৪টা space লাগে।')
  if (e.type === 'SyntaxError') return say('Python cannot read this. Look for a missing ), quote " or colon :. The mistake may be one line higher.', 'Python এটা পড়তে পারছে না। কোথাও ), " বা : বাদ পড়েছে কি না দেখো। ভুলটা এক লাইন উপরেও হতে পারে।')
  if (e.type === 'TypeError') return say('Two things that do not fit together, such as text + a number. Use str() or int() to change one of them.', 'দুটো জিনিস মিলছে না, যেমন লেখা + সংখ্যা। str() বা int() দিয়ে একটাকে বদলাও।')
  if (e.type === 'ValueError') return say('The value has the wrong form. int() only accepts text that looks like a whole number.', 'মানটার ধরন ঠিক নেই। int() শুধু পূর্ণসংখ্যার মতো লেখা নিতে পারে।')
  if (e.type === 'IndexError') return say('That place does not exist in the list. Counting starts at 0.', 'তালিকায় ওই ঘরটা নেই। গোনা শুরু হয় 0 থেকে।')
  if (e.type === 'KeyError') return say('That key is not in the dictionary.', 'dictionary-তে ওই key নেই।')
  if (e.type === 'ZeroDivisionError') return say('Nothing can be divided by 0.', '0 দিয়ে ভাগ করা যায় না।')
  if (e.type === 'TimeLimitError') return say('The program never stops. Something inside the loop must change so that it can end.', 'প্রোগ্রামটা থামছে না। loop-এর ভেতরে এমন কিছু বদলাতে হবে যাতে সে শেষ হতে পারে।')
  if (e.type === 'EOFError') return say('The program asked for input more often than this task gives it.', 'এই কাজে যতবার দরকার, প্রোগ্রাম তার চেয়ে বেশিবার input চেয়েছে।')
  return say(`${e.type}: ${e.text}`, `${e.type}: ${e.text}`)
}

const tidy = (s: string) => s.replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).join('\n').replace(/\n+$/, '')
export const sameOutput = (a: string, b: string) => tidy(a) === tidy(b)
/** the first line that differs */
export function firstDifference(want: string, got: string) {
  const a = tidy(want).split('\n'), b = tidy(got).split('\n')
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return { line: i + 1, want: a[i] ?? null, got: tidy(got) === '' ? null : b[i] ?? null }
  return null
}
