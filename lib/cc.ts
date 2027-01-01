'use client'

import type { PyError, PyResult } from './py'

// C running inside the page (JSCPP, public/cc.js), so the C journey can check code at once.
// It knows everything the journey uses. It has no struct and no files: for those, use the
// Compiler page, which runs real GCC.

type Cpp = { run(code: string, input: string, o: unknown): number }
const lib = () => (window as unknown as { JSCPP?: Cpp }).JSCPP
let loading: Promise<void> | null = null
export const loadC = () => (loading ??= new Promise<void>((ok, no) => {
  if (lib()) { ok(); return }
  const s = document.createElement('script')
  s.src = '/cc.js'
  s.onload = () => ok()
  s.onerror = () => { loading = null; s.remove(); no(new Error('C did not load')) }
  document.head.append(s)
}))

function readError(raw: string, code: string): PyError {
  if (/Time limit/i.test(raw)) return { type: 'TimeLimitError', text: raw, line: null }
  const p = raw.match(/line (\d+) \(column (\d+)\)/)
  if (/Parsing Failure/.test(raw) && p) {
    let line = Number(p[1])
    // a missing ; is noticed at the start of the NEXT line, so point at the line that needs it
    const lines = code.split('\n')
    if (Number(p[2]) <= (lines[line - 1]?.match(/^\s*/)?.[0].length ?? 0) + 1) { let k = line - 2; while (k > 0 && !lines[k].trim()) k--; if (k >= 0 && !/[;{}>:]\s*(\/\/.*)?$/.test(lines[k])) return { type: 'MissingSemicolon', text: raw, line: k + 1 } }
    if (line > lines.length) line = lines.length
    return { type: 'SyntaxError', text: raw, line }
  }
  const at = raw.match(/^(\d+):\d+ ([\s\S]*)/), text = at ? at[2] : raw, line = at ? Number(at[1]) : null
  if (/does not exist/.test(text)) return { type: 'NameError', text: `'${text.match(/variable (\S+)/)?.[1] ?? '?'}'`, line }
  if (/index out of bound|out of bound/i.test(text)) return { type: 'IndexError', text, line }
  if (/zero/i.test(text)) return { type: 'ZeroDivisionError', text, line }
  return { type: 'Error', text: text.split('\n')[0].slice(0, 160), line }
}

export async function runC(code: string, stdin: string[] = []): Promise<PyResult> {
  await loadC()
  let out = ''
  const src = code.replace(/\t/g, '    ').replace(/\r/g, '')
  try {
    // JSCPP drops a space that follows a comma inside quotes, so write that space as \x20
    const safe = src.replace(/"(?:[^"\\\n]|\\.)*"/g, (q) => q.replace(/, /g, ',\\x20'))
    lib()!.run(safe, stdin.join('\n') + (stdin.length ? '\n' : ''), { stdio: { write: (s: string) => { if (out.length < 20000) out += s } }, maxTimeout: 2500, unsigned_overflow: 'ignore' })
    return { out, screen: out, error: null }
  } catch (e) {
    return { out, screen: out, error: readError(String((e as Error)?.message ?? e), src) }
  }
}

export function explainC(e: PyError): { en: string; bn: string } {
  const a = e.line ? { en: `Line ${e.line}: `, bn: `লাইন ${e.line}: ` } : { en: '', bn: '' }, say = (en: string, bn: string) => ({ en: a.en + en, bn: a.bn + bn })
  if (e.type === 'MissingSemicolon') return say('This line needs a semicolon ; at the end.', 'এই লাইনের শেষে ; লাগবে।')
  if (e.type === 'SyntaxError') return say('C cannot read this. Look for a missing ; or ) or " or }.', 'C এটা পড়তে পারছে না। কোথাও ; বা ) বা " বা } বাদ গেছে কি না দেখো।')
  if (e.type === 'NameError') { const n = e.text.match(/'(.+?)'/)?.[1] ?? '?'; return say(`C does not know the name ${n}. Is it spelled right? Did you declare it, like int ${n};?`, `C ${n} নামটা চেনে না। বানান ঠিক আছে? আগে int ${n}; লিখে বানিয়েছ?`) }
  if (e.type === 'TimeLimitError') return say('The program never stops. Something inside the loop must change so that it can end.', 'প্রোগ্রাম থামছে না। loop-এর ভেতরে এমন কিছু বদলাতে হবে যাতে সে শেষ হয়।')
  if (e.type === 'IndexError') return say('That place does not exist in the array. Counting starts at 0.', 'array-তে ওই ঘর নেই। গোনা শুরু 0 থেকে।')
  if (e.type === 'ZeroDivisionError') return say('Nothing can be divided by 0.', '0 দিয়ে ভাগ করা যায় না।')
  return say(e.text, `C বলছে: ${e.text}`)
}
