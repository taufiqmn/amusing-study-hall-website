'use client'

import type { PointerEvent, ReactNode } from 'react'
import SiteHeader from '@/components/SiteHeader'
import Ribbons from './Ribbons'
import { display } from '@/lib/fonts'
import styles from './Glass.module.css'

// Page shell for the whole site: moving ribbons, the floating menu, and see-through
// cards (it overrides --card-bg, so old cards turn to glass without edits).
//
// calm: 0 = full colour for pages you look at, 0.6 = quiet for pages you read.

export default function GlassPage({ children, calm = 0.15 }: { children: ReactNode; calm?: number }) {
  // the soft light on [data-glass] cards follows the pointer
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-glass]')
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
    el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -5}deg`)
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`)
  }
  return (
    <div className={`${styles.page} ${display.variable}`} onPointerMove={follow}>
      <div className={styles.light} aria-hidden="true" />
      <Ribbons calm={calm} />
      <SiteHeader />
      {children}
    </div>
  )
}
