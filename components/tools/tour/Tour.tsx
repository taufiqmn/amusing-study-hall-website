'use client'

import { useEffect, useRef, useState } from 'react'
import { useT } from '@/lib/lang'
import { sfx } from '@/lib/sfx'
import { SLIDES } from './slides'
import css from './Tour.module.css'

const b = (en: string, bn: string) => ({ en, bn })
const key = (slug: string) => `ash-tour-${slug}`
/** a new student gets the pictures first; whoever has seen or skipped them goes straight to the tool */
export const isNew = (slug: string) => { try { return !localStorage.getItem(key(slug)) } catch { return false } }

/** the rules of a tool in pictures: Back, Next, Skip */
export default function Tour({ slug, onDone }: { slug: string; onDone: () => void }) {
  const t = useT(), all = SLIDES[slug] ?? []
  const [i, setI] = useState(0)
  const next = useRef<HTMLButtonElement>(null)
  const last = i === all.length - 1, s = all[i]
  const close = (sound: 'skip' | 'good') => { try { localStorage.setItem(key(slug), '1') } catch {} sfx(sound, 5); onDone() }
  const go = (k: number) => { if (k < 0) return; if (k >= all.length) { close('good'); return } sfx('tick'); setI(k) }
  const live = useRef({ go, i })
  useEffect(() => { live.current = { go, i } })
  useEffect(() => {
    next.current?.focus({ preventScroll: true })
    const f = (e: KeyboardEvent) => { const m = live.current; if (e.key === 'ArrowRight') m.go(m.i + 1); if (e.key === 'ArrowLeft') m.go(m.i - 1) }
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f)
  }, [])
  if (!s) return null
  return (
    <section className={css.tour} data-own-sound aria-label={t(b('The rules in pictures', 'ছবিতে নিয়ম'))}>
      <div className={css.head}><p>{t(b('Picture {n} of {m}', '{m}টার মধ্যে {n} নম্বর ছবি'), { n: i + 1, m: all.length })}</p><button type="button" className={css.btn} onClick={() => close('skip')}>{t(b('Skip, I know this', 'বাদ দাও, আমি জানি'))}</button></div>
      <div className={css.pic} aria-hidden="true"><svg key={i} viewBox="0 0 640 280">{s.pic}</svg></div>
      <div className={css.words} aria-live="polite"><h2>{t(s.t)}</h2><p>{t(s.d)}</p></div>
      <div className={css.foot}>
        <button type="button" className={css.btn} disabled={!i} onClick={() => go(i - 1)}>{t(b('Back', 'আগেরটা'))}</button>
        <div className={css.dots}>{all.map((_, k) => <button key={k} type="button" aria-label={`${k + 1}`} aria-current={k === i || undefined} onClick={() => go(k)} />)}</div>
        <button ref={next} type="button" className={`${css.btn} ${css.next}`} onClick={() => go(i + 1)}>{last ? t(b('Start', 'শুরু করো')) : t(b('Next', 'পরেরটা'))}</button>
      </div>
    </section>)
}
