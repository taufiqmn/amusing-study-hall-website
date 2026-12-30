'use client'

import { createContext, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import SiteHeader from '@/components/SiteHeader'
import WishBox from '@/components/WishBox'
import Ribbons from './Ribbons'
import { display } from '@/lib/fonts'
import styles from './Glass.module.css'

// One menu and one background for the whole site. They live in app/layout.tsx and stay
// alive when the page changes, so the glass drop can slide from tab to tab, the stars
// never jump, and the music never stops.

export const Calm = createContext<(n: number) => void>(() => {})

const ORDER = ['/dashboard', '/courses', '/practice', '/question-bank', '/tools', '/compiler', '/login', '/signup']
const place = (p: string) => (p === '/' ? -1 : ORDER.findIndex((o) => p.startsWith(o === '/courses' && /^\/(lessons|journey)/.test(p) ? p : o)))
const depth = (p: string) => (p.startsWith('/lessons') || p.startsWith('/journey/') ? 3 : p.split('/').filter(Boolean).length)

export default function SiteShell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const [calm, setCalm] = useState(0.15)
  const stage = useRef<HTMLDivElement>(null)
  const last = useRef(path)

  // the new page comes in from the side its tab is on; a page inside a page zooms in
  useLayoutEffect(() => {
    const from = last.current
    last.current = path
    if (from === path || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const side = Math.sign(place(path) - place(from))
    const start = side ? `translateX(${side * 64}px)` : `scale(${depth(path) > depth(from) ? 0.955 : 1.035})`
    stage.current?.animate([{ opacity: 0, transform: start }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' })
  }, [path])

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
    <Calm.Provider value={setCalm}>
      <div className={`${styles.page} ${display.variable}`} onPointerMove={follow}>
        <div className={styles.light} aria-hidden="true" />
        <Ribbons calm={calm} />
        <SiteHeader />
        <div ref={stage}>{children}</div>
        <WishBox />
      </div>
    </Calm.Provider>
  )
}
