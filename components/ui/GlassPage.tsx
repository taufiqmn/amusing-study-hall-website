'use client'

import type { PointerEvent, ReactNode } from 'react'
import SiteHeader from '@/components/SiteHeader'
import { display } from '@/lib/fonts'
import styles from './Glass.module.css'

// Page shell for every page except home. It lays soft light behind the page and
// makes --card-bg see-through, so existing cards turn to glass without edits.
// Add data-glass to an element to let the highlight follow the pointer.

export default function GlassPage({ children }: { children: ReactNode }) {
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-glass]')
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div className={`${styles.page} ${display.variable}`} onPointerMove={follow}>
      <div className={styles.light} aria-hidden="true" />
      <SiteHeader />
      {children}
    </div>
  )
}
