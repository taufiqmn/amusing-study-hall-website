'use client'

import Tx from '@/components/ui/Tx'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { LANGS, getLines, getProgram, type Lang, type Style, type Topic } from './snippets'
import { isBasic, secondStyle } from './basics'
import { paint } from './highlight'
import styles from './Lab.module.css'

const LANG_KEY = 'ash-lab-lang'

export default function CodePanel({ topic, size, active, note, nums, word }: { /** the text for the Huffman program */ word?: string; topic: Topic; size: number; nums?: number[]; active: string[]; note?: string }) {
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

  const second = isBasic(topic) ? secondStyle(topic, lang) : 'Ready-made'
  const shown: Style = second ? style : 'scratch'
  const pick = (l: Lang) => {
    setLang(l)
    try { localStorage.setItem(LANG_KEY, l) } catch {}
  }

  const lines = useMemo(() => getLines(topic, shown, lang, size, nums, word), [topic, shown, lang, size, nums, word])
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
    const text = getProgram(topic, shown, lang, size, nums, word)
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
        {second && <div className={styles.seg} role="group" aria-label="Code style">
          <button type="button" aria-pressed={style === 'scratch'} className={style === 'scratch' ? styles.segOn : ''} onClick={() => setStyle('scratch')}><Tx>Build it</Tx></button>
          <button type="button" aria-pressed={style === 'builtin'} className={style === 'builtin' ? styles.segOn : ''} onClick={() => setStyle('builtin')}><Tx>{second}</Tx></button>
        </div>}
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
            {topic === 'array' ? 'C has no list that grows by itself. The plain array on the left is all there is, so you move the numbers yourself.' : nums
              ? 'C has a ready-made sort called qsort, but it needs pointers. Writing your own is the better way to learn.'
              : `C has no ready-made ${topic === 'stack' ? 'stack' : 'queue'}. You build it yourself with an array, which is the best way to learn it.`}
            <button type="button" className={styles.textBtn} onClick={() => setStyle('scratch')}>Show me that code</button>
          </p>
        )}
      </div>

      <div className={styles.codeFoot}>
        <span><Tx>{shown === 'builtin' && lines ? isBasic(topic) ? second === 'With pointers' ? 'Same steps, but each link is a real memory address.' : 'The library does these steps for you.' : nums ? 'One line does all the work. The steps on the left are hidden inside it.' : 'A ready-made version grows by itself, so it has no fixed size.' : 'The lit line is the one running now.'}</Tx></span>
        {lines && (
          <span className={styles.codeActions}>
            <button type="button" className={styles.textBtn} onClick={copy}><Tx>{copied ? 'Copied' : 'Copy code'}</Tx></button>
            <Link className={styles.textBtn} onClick={() => { if (word) try { sessionStorage.setItem('ash-code', JSON.stringify({ lang, code: getProgram(topic, shown, lang, size, nums, word), stdin: '' })) } catch {} }} href={word ? `/compiler?lang=${lang}&from=lesson` : `/compiler?lang=${lang}&example=${topic}&style=${shown}&size=${size}${nums ? `&nums=${nums.join('-')}` : ''}`}><Tx>Open in compiler</Tx></Link>
          </span>
        )}
      </div>
    </div>
  )
}
