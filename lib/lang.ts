'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { BN } from './bn'
import { TERMS } from './terms'

// Bangla or English for the whole site.
//   const t = useT()
//   t('Log in')                      looks the sentence up in lib/bn.ts
//   t({ en: 'Hello', bn: 'হ্যালো' })   text that carries both languages
// Key words of programming stay English and get the Bangla meaning in brackets:
// write [variable] in a Bangla sentence and it becomes  variable (চলক).

export type Lang = 'en' | 'bn'
export type L = { en: string; bn: string }
export type Text = string | L

let now: Lang = 'en'
let read = false
const subs = new Set<() => void>()
const get = () => {
  if (!read) { read = true; try { if (localStorage.getItem('ash-lang') === 'bn') now = 'bn' } catch {} }
  if (typeof document !== 'undefined') document.documentElement.dataset.lang = now
  return now
}
const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }

export function setLang(l: Lang) {
  now = l; read = true
  document.documentElement.dataset.lang = l
  try { localStorage.setItem('ash-lang', l) } catch {}
  subs.forEach((f) => f())
}
export const useLang = () => useSyncExternalStore(watch, get, () => 'en' as Lang)

const terms = (s: string) => s.replace(/\[([a-zA-Z][a-zA-Z -]*)\]/g, (all, w: string) => (TERMS[w.toLowerCase()] ? `${w} (${TERMS[w.toLowerCase()]})` : all))
export const say = (x: Text, lang: Lang): string => {
  if (typeof x !== 'string') return lang === 'bn' ? terms(x.bn) : x.en
  return lang === 'bn' && BN[x] ? terms(BN[x]) : x
}

/** Course text from the database can carry both languages: "Hello ‖ হ্যালো" */
export const both = (s: string, lang: Lang): string => { const i = s.indexOf('‖'); return i < 0 ? s : lang === 'bn' ? terms(s.slice(i + 1).trim()) : s.slice(0, i).trim() }

const DIGITS = '০১২৩৪৫৬৭৮৯'
/** numbers in running text; code always keeps 0-9 */
export const num = (n: number | string, lang: Lang) => (lang === 'bn' ? String(n).replace(/\d/g, (d) => DIGITS[+d]) : String(n))

/** t('Hello {name}', { name }) */
export function useT() {
  const lang = useLang()
  return useCallback((x: Text, fill?: Record<string, string | number>) => {
    let s = say(x, lang)
    if (fill) for (const k in fill) s = s.replaceAll(`{${k}}`, typeof fill[k] === 'number' ? num(fill[k], lang) : String(fill[k]))
    return s
  }, [lang])
}
