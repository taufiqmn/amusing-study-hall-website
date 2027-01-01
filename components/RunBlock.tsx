'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Tx from '@/components/ui/Tx'
import { paint } from '@/components/interactive/ds/highlight'
import styles from './RunBlock.module.css'

// A program inside a lesson. The output was recorded from a real run, so Run answers at
// once, even without internet. "Change it" opens the code in the Compiler.

const NAMES: Record<string, string> = { c: 'C', cpp: 'C++', java: 'Java', python: 'Python' }

export default function RunBlock({ code, lang = 'c', out, stdin }: { code: string; lang?: string; out?: string; stdin?: string }) {
  const router = useRouter()
  const [shown, setShown] = useState(-1)
  const [copied, setCopied] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const lines = (out ?? '').replace(/\n$/, '').split('\n')
  const run = () => {
    timers.current.forEach(clearTimeout)
    setShown(0)
    timers.current = lines.map((_, i) => window.setTimeout(() => setShown(i + 1), 260 + i * 130))
  }
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); timers.current.push(window.setTimeout(() => setCopied(false), 1500)) } catch {} }
  const change = () => {
    try { sessionStorage.setItem('ash-code', JSON.stringify({ lang, code, stdin: stdin ?? '' })) } catch {}
    router.push(`/compiler?lang=${lang}&from=lesson`)
  }

  return (
    <div className={styles.box}>
      <div className={styles.bar}>
        <span>{NAMES[lang] ?? lang}</span>
        <button type="button" onClick={copy}><Tx>{copied ? 'Copied' : 'Copy'}</Tx></button>
        <button type="button" onClick={change}><Tx>Change it</Tx></button>
        {out !== undefined && <button type="button" className={styles.run} onClick={run}><Tx>{shown < 0 ? 'Run' : 'Run again'}</Tx></button>}
      </div>
      <pre className={styles.code}>{code.split('\n').map((l, i) => <div key={i}><i>{i + 1}</i>{paint(l) || ' '}</div>)}</pre>
      {shown >= 0 && (
        <div className={styles.out}>
          {stdin && <p className={styles.typed}><Tx>You type:</Tx> {stdin.trim().split('\n').map((x, i) => <b key={i}>{x}</b>)}</p>}
          <pre role="status">{lines.slice(0, shown).map((l, i) => <div key={i}>{l || ' '}</div>)}{shown < lines.length && <span className={styles.cursor} />}</pre>
        </div>
      )}
    </div>
  )
}
