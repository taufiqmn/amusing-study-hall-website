'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { LANGS, getLines, getProgram, type Lang, type Style, type Topic } from './snippets'
import styles from './Lab.module.css'

const KEYWORDS = /\b(int|void|if|else|return|const|using|namespace|class|static|final|public|new|import|from|def|global|not|include|define)\b/
const TOKEN = /(\/\/.*$|#(?!include|define).*$|"(?:[^"\\]|\\.)*"|\b\d+\b|\b[A-Za-z_]\w*\b)/g

function paint(text: string) {
  return text.split(TOKEN).map((part, i) => {
    if (!part) return null
    let cls = ''
    if (part.startsWith('//') || /^#(?!include|define)/.test(part)) cls = styles.tComment
    else if (part.startsWith('"')) cls = styles.tString
    else if (/^\d+$/.test(part)) cls = styles.tNumber
    else if (KEYWORDS.test(part) && part.match(KEYWORDS)?.[0] === part) cls = styles.tKeyword
    return cls ? <span key={i} className={cls}>{part}</span> : part
  })
}

const LANG_KEY = 'ash-lab-lang'

export default function CodePanel({ topic, size, active, note }: { topic: Topic; size: number; active: string[]; note?: string }) {
  const [lang, setLang] = useState<Lang>('c')
  const [style, setStyle] = useState<Style>('scratch')
  const [copied, setCopied] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY) as Lang | null
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved language exists only in the browser
      if (saved && LANGS.some((l) => l.id === saved)) setLang(saved)
    } catch {}
  }, [])

  const pick = (l: Lang) => {
    setLang(l)
    try { localStorage.setItem(LANG_KEY, l) } catch {}
  }

  const lines = useMemo(() => getLines(topic, style, lang, size), [topic, style, lang, size])
  const isOn = (tag?: string) => !!tag && tag.split(' ').some((t) => active.includes(t))

  // keep the running line in view inside the panel, without moving the page
  const key = active.join()
  useEffect(() => {
    const el = box.current
    const row = el?.querySelector<HTMLElement>('[data-on="true"]')
    if (!el || !row) return
    const top = row.offsetTop - el.clientHeight / 2 + row.clientHeight / 2
    el.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [key, lang, style])

  const copy = async () => {
    const text = getProgram(topic, style, lang, size)
    if (!text) return
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch {}
  }

  return (
    <div className={styles.code}>
      <div className={styles.codeBar}>
        <div className={styles.seg} role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button key={l.id} type="button" aria-pressed={lang === l.id} className={lang === l.id ? styles.segOn : ''} onClick={() => pick(l.id)}>{l.label}</button>
          ))}
        </div>
        <div className={styles.seg} role="group" aria-label="Code style">
          <button type="button" aria-pressed={style === 'scratch'} className={style === 'scratch' ? styles.segOn : ''} onClick={() => setStyle('scratch')}>Build it</button>
          <button type="button" aria-pressed={style === 'builtin'} className={style === 'builtin' ? styles.segOn : ''} onClick={() => setStyle('builtin')}>Ready-made</button>
        </div>
      </div>

      <div ref={box} className={styles.codeBox} tabIndex={0} aria-label="Program code">
        {lines ? (
          lines.map((l, i) => (
            <div key={i} data-on={isOn(l.tag)} className={`${styles.line} ${isOn(l.tag) ? styles.lineOn : ''}`}>
              <span className={styles.no}>{i + 1}</span>
              <span>{paint(l.text) || ' '}</span>
              {note && isOn(l.tag) && <span className={styles.note}>{note}</span>}
            </div>
          ))
        ) : (
          <p className={styles.noLib}>
            C has no ready-made {topic === 'stack' ? 'stack' : 'queue'}. You build it yourself with an array, which is the best way to learn it.
            <button type="button" className={styles.textBtn} onClick={() => setStyle('scratch')}>Show me that code</button>
          </p>
        )}
      </div>

      <div className={styles.codeFoot}>
        <span>{style === 'builtin' && lines ? 'A ready-made version grows by itself, so it has no fixed size.' : 'The lit line is the one running now.'}</span>
        {lines && (
          <span className={styles.codeActions}>
            <button type="button" className={styles.textBtn} onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
            <Link className={styles.textBtn} href={`/compiler?lang=${lang}&example=${topic}&style=${style}&size=${size}`}>Open in compiler</Link>
          </span>
        )}
      </div>
    </div>
  )
}
