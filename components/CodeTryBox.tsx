'use client'

import { useState } from 'react'
import { LiquidTabs } from '@/components/ui/Liquid'
import Tx from '@/components/ui/Tx'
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
  starters,
}: {
  /** another first text for each language */
  starters?: Partial<Record<RunLang, string>>
  starter?: string
  stdin?: string
  expected?: string
  defaultLang?: RunLang
}) {
  const [lang, setLang] = useState<RunLang>(defaultLang)
  const [code, setCode] = useState(starters?.[defaultLang] ?? starter)
  const [output, setOutput] = useState('')
  const [status, setStatus] = useState<'idle' | 'running' | 'ok' | 'err' | 'pass' | 'fail'>('idle')

  const change = (l: RunLang) => { if (starters && code === (starters[lang] ?? starter)) setCode(starters[l] ?? ''); setLang(l) }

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
      <p className={s.head}><Tx>Write your answer and run it</Tx></p>
      <div className={s.bar}>
        <LiquidTabs label="Language" active={RUN_LANGS.findIndex((l) => l.id === lang)}>
          {RUN_LANGS.map(({ id, label }) => <button key={id} type="button" data-tab aria-pressed={lang === id} onClick={() => change(id)}>{label}</button>)}
        </LiquidTabs>
        <span className={s.acts}>
          <button type="button" className={s.run} onClick={() => execute(false)} disabled={status === 'running'}><Tx>Run</Tx></button>
          {expected !== undefined && <button type="button" className={s.check} onClick={() => execute(true)} disabled={status === 'running'}><Tx>Check answer</Tx></button>}
        </span>
      </div>
      <textarea className={s.code} value={code} onChange={(e) => setCode(e.target.value)} rows={Math.min(18, Math.max(9, code.split('\n').length + 1))} spellCheck={false} aria-label="Your code" placeholder="Write your solution here" />
      {status !== 'idle' && <pre className={s.out} data-state={status} role="status">{status === 'running' ? 'Running…' : output}</pre>}
      {status === 'pass' && <p className={s.pass}><Tx>Correct. Your output matches.</Tx></p>}
      {status === 'fail' && <p className={s.fail}><Tx>Not yet. Compare your output with the expected one, then try again or open the solution.</Tx></p>}
    </div>
  )
}
