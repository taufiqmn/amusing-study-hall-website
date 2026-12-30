'use client'

import { useState } from 'react'
import { LiquidTabs } from '@/components/ui/Liquid'
import s from './CodeTryBox.module.css'
import { RUN_LANGS, runCode, type RunLang } from '@/lib/run-code'

// Inline "Try it yourself" compiler for long questions.
// Free-run (see output) + optional Check (compare stdout to `expected`).
// Runs through the /api/run server route.

export default function CodeTryBox({
  starter = '',
  stdin = '',
  expected,
  defaultLang = 'c',
}: {
  starter?: string
  stdin?: string
  expected?: string
  defaultLang?: RunLang
}) {
  const [lang, setLang] = useState<RunLang>(defaultLang)
  const [code, setCode] = useState(starter)
  const [output, setOutput] = useState('')
  const [status, setStatus] = useState<'idle' | 'running' | 'ok' | 'err' | 'pass' | 'fail'>('idle')

  const execute = async (check: boolean) => {
    setStatus('running')
    setOutput('')
    const r = await runCode(lang, code, stdin)
    setOutput([r.stdout, r.errors].filter(Boolean).join('\n') || '(no output)')
    if (r.kind === 'ok' && check && expected !== undefined) {
      const norm = (t: string) => t.replace(/\s+/g, ' ').trim()
      setStatus(norm(r.stdout) === norm(expected) ? 'pass' : 'fail')
    } else {
      setStatus(r.kind === 'ok' ? 'ok' : 'err')
    }
  }

  return (
    <div className={s.box}>
      <p className={s.head}>Write your answer and run it</p>
      <div className={s.bar}>
        <LiquidTabs label="Language" active={RUN_LANGS.findIndex((l) => l.id === lang)}>
          {RUN_LANGS.map(({ id, label }) => <button key={id} type="button" data-tab aria-pressed={lang === id} onClick={() => setLang(id)}>{label}</button>)}
        </LiquidTabs>
        <span className={s.acts}>
          <button type="button" className={s.run} onClick={() => execute(false)} disabled={status === 'running'}>Run</button>
          {expected !== undefined && <button type="button" className={s.check} onClick={() => execute(true)} disabled={status === 'running'}>Check answer</button>}
        </span>
      </div>
      <textarea className={s.code} value={code} onChange={(e) => setCode(e.target.value)} rows={Math.min(18, Math.max(9, code.split('\n').length + 1))} spellCheck={false} aria-label="Your code" placeholder="Write your solution here" />
      {status !== 'idle' && <pre className={s.out} data-state={status} role="status">{status === 'running' ? 'Running…' : output}</pre>}
      {status === 'pass' && <p className={s.pass}>Correct. Your output matches.</p>}
      {status === 'fail' && <p className={s.fail}>Not yet. Compare your output with the expected one, then try again or open the solution.</p>}
    </div>
  )
}
