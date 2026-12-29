import { NextRequest, NextResponse } from 'next/server'
import type { RunLang, RunResult } from '@/lib/run-code'

// Runs student code on Wandbox (https://wandbox.org), a free service that needs no key.
// The public Piston server used before stopped accepting open requests in February 2026.

export const maxDuration = 45

const WANDBOX = 'https://wandbox.org/api'

// Tried first. If Wandbox retires one of these, the newest match from its live list is used.
const PREFERRED: Record<RunLang, string> = { c: 'gcc-13.2.0-c', cpp: 'gcc-13.2.0', java: 'openjdk-jdk-22+36', python: 'cpython-3.13.18' }
const MATCH: Record<RunLang, RegExp> = { c: /^gcc-\d.*-c$/, cpp: /^gcc-\d[\d.]*$/, java: /^openjdk-/, python: /^cpython-3\.\d/ }

async function compilerFor(lang: RunLang): Promise<string> {
  try {
    const res = await fetch(`${WANDBOX}/list.json`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) })
    const names: string[] = ((await res.json()) as { name: string }[]).map((c) => c.name)
    if (names.includes(PREFERRED[lang])) return PREFERRED[lang]
    return names.find((n) => MATCH[lang].test(n)) ?? PREFERRED[lang]
  } catch {
    return PREFERRED[lang]
  }
}

export async function POST(req: NextRequest) {
  let body: { lang?: string; code?: string; stdin?: string }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'The request was not readable.' }, { status: 400 }) }

  const lang = body.lang as RunLang
  if (!Object.hasOwn(PREFERRED, lang) || typeof body.code !== 'string' || !body.code.trim()) {
    return NextResponse.json({ error: 'Write some code first, then press Run.' }, { status: 400 })
  }
  if (body.code.length > 50_000) return NextResponse.json({ error: 'This program is too long to run here.' }, { status: 413 })

  // Wandbox saves Java as prog.java, so a public class would not compile there
  const code = lang === 'java' ? body.code.replace(/^(\s*)public\s+((?:final\s+|abstract\s+)*class\b)/gm, '$1$2') : body.code

  try {
    const res = await fetch(`${WANDBOX}/compile.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ compiler: await compilerFor(lang), code, stdin: String(body.stdin ?? '') }),
      signal: AbortSignal.timeout(35_000),
    })
    if (!res.ok) throw new Error(String(res.status))
    const d = await res.json()
    const stdout: string = d.program_output || ''
    const failed = (d.status && d.status !== '0') || !!d.signal
    // compiler_error also carries warnings, so only a failed build with no program output counts as a compile error
    const compileFailed = failed && !!d.compiler_error && !stdout && !d.program_error && !d.signal
    const result: RunResult = compileFailed
      ? { kind: 'compile', stdout: '', errors: d.compiler_error }
      : { kind: failed ? 'runtime' : 'ok', stdout, errors: [d.program_error, d.signal && `Stopped: ${d.signal}`, failed && !d.program_error && !d.signal && `Program ended with code ${d.status}.`].filter(Boolean).join('\n') }
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: 'The compiler service is not answering. Try again in a minute.' }, { status: 502 })
  }
}
