'use client'

import { useRef, type KeyboardEvent } from 'react'
import { paint } from '@/components/interactive/ds/highlight'
import styles from './Editor.module.css'

const KEYS = { python: ['Tab', '(', ')', '"', ':', '=', '[', ']', '#'], c: ['Tab', '(', ')', '{', '}', ';', '"', '%', '&', '*', '[', ']'] }

/** A small editor for Python and C: colours, line numbers, Tab, and a new line that keeps its spaces.
 *  Ctrl or Cmd + Enter runs the code. Phones get a row of keys that are hard to find. */
export default function CodeEditor({ value, onChange, onRun, label, badLine, lang = 'python' }: { lang?: keyof typeof KEYS; value: string; onChange: (s: string) => void; onRun?: () => void; label: string; badLine?: number | null }) {
  const area = useRef<HTMLTextAreaElement>(null)
  const lines = value.split('\n')

  const put = (text: string, from: number, to: number, caret = from + text.length) => {
    const el = area.current!
    onChange(value.slice(0, from) + text + value.slice(to))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(caret, caret) })
  }
  const key = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const { selectionStart: a, selectionEnd: z } = e.currentTarget
    const start = value.lastIndexOf('\n', a - 1) + 1, before = value.slice(start, a)
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun?.() }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); put('    ', a, z) }
    else if (e.key === 'Tab') { if (/^ {1,4}/.test(value.slice(start))) { e.preventDefault(); const n = value.slice(start).match(/^ {1,4}/)![0].length; put('', start, start + n, Math.max(start, a - n)) } }
    else if (e.key === 'Enter') { e.preventDefault(); put(`\n${before.match(/^ */)![0]}${/[:{]\s*$/.test(before) ? '    ' : ''}`, a, z) }
    else if (e.key === 'Backspace' && a === z && before && /^( {4})+$/.test(before)) { e.preventDefault(); put('', a - 4, a, a - 4) }
    else if (e.key === '}' && a === z && /^( {4})+$/.test(before)) { e.preventDefault(); put('}', a - 4, a) } // a closing bracket steps back
    else if (e.key === 'Escape') e.currentTarget.blur() // so keyboard users can leave the box
  }
  return (
    <div className={styles.editor}>
      <div className={styles.scroll}>
        <div className={styles.nums} aria-hidden="true">{lines.map((_, i) => <span key={i} data-bad={badLine === i + 1 || undefined}>{i + 1}</span>)}</div>
        <div className={styles.paper}>
          <pre aria-hidden="true">{lines.map((l, i) => <div key={i} data-bad={badLine === i + 1 || undefined}>{paint(l)}{'\u200b'}</div>)}</pre>
          <textarea ref={area} value={value} onChange={(e) => onChange(e.target.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"))} onKeyDown={key} aria-label={label} spellCheck={false} autoCapitalize="none" autoCorrect="off" autoComplete="off" wrap="off" />
        </div>
      </div>
      <div className={styles.keys} aria-hidden="true">{KEYS[lang].map((k) => <button key={k} type="button" tabIndex={-1} onPointerDown={(e) => { e.preventDefault(); const el = area.current!; put(k === 'Tab' ? '    ' : k, el.selectionStart, el.selectionEnd) }}>{k}</button>)}</div>
    </div>
  )
}

export function Code({ children }: { children: string }) {
  return <pre className={styles.show}>{children.split('\n').map((l, i) => <div key={i}>{paint(l)}{'\u200b'}</div>)}</pre>
}
/** what came out of the program */
export function Screen({ children, label, tone }: { children: string; label: string; tone?: 'good' | 'bad' }) {
  return <figure className={styles.screen} data-tone={tone}><figcaption>{label}</figcaption><pre>{children || ' '}</pre></figure>
}
