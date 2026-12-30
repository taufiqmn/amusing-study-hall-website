'use client'

import { setLang, useLang } from '@/lib/lang'
import { LiquidLayer } from '@/components/ui/Liquid'
import styles from './LangToggle.module.css'

/** English or Bangla for the whole site */
export default function LangToggle() {
  const bn = useLang() === 'bn'
  return (
    <button type="button" className={styles.btn} role="switch" aria-checked={bn} aria-label="বাংলা" title={bn ? 'Switch to English' : 'বাংলায় দেখো'} onClick={() => setLang(bn ? 'en' : 'bn')}>
      <LiquidLayer kind="button" />
      <span className={styles.knob} aria-hidden="true" />
      <span data-on={!bn || undefined} aria-hidden="true">En</span><span data-on={bn || undefined} aria-hidden="true" lang="bn">বাং</span>
    </button>
  )
}
