// One place that talks to /api/run. Used by the Compiler page and the
// "Try it yourself" boxes inside lessons.

export type RunLang = 'c' | 'cpp' | 'java' | 'python'
export const RUN_LANGS: { id: RunLang; label: string }[] = [
  { id: 'c', label: 'C' }, { id: 'cpp', label: 'C++' }, { id: 'java', label: 'Java' }, { id: 'python', label: 'Python' },
]

/** kind says what happened, so the page never shows a failure as a success */
export type RunResult = { kind: 'ok' | 'compile' | 'runtime' | 'service'; stdout: string; errors: string }

export async function runCode(lang: RunLang, code: string, stdin: string): Promise<RunResult> {
  try {
    const res = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, code, stdin }) })
    const data = await res.json()
    if (!res.ok) return { kind: 'service', stdout: '', errors: data.error || 'The compiler service is not answering. Try again in a minute.' }
    return data as RunResult
  } catch {
    return { kind: 'service', stdout: '', errors: 'Could not reach the compiler. Check your internet connection and try again.' }
  }
}
