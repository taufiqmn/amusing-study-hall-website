'use client'

import { flushSync } from 'react-dom'
import { useTheme } from '@/lib/theme-context'
import styles from './ThemeToggle.module.css'

// A little piece of sky. The sun rolls across, turns into the moon, the clouds sink and
// the stars come out. The new colours then spread over the page from the switch.

const STARS = [[16, 9, 2.4], [27, 22, 1.7], [38, 8, 1.9], [12, 26, 1.6], [33, 29, 1.5], [22, 15, 1.4]]

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const night = theme === 'dark'

  const flip = (el: HTMLElement) => {
    const doc = document as Document & { startViewTransition?: (f: () => void) => { ready: Promise<void> } }
    if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { toggleTheme(); return }
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    doc.startViewTransition(() => {
      document.documentElement.setAttribute('data-theme', night ? 'light' : 'dark')
      flushSync(toggleTheme)
    }).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    }).catch(() => {})
  }

  return (
    <button type="button" role="switch" aria-checked={night} aria-label="Night colours" className={styles.sky} data-night={night} onClick={(e) => flip(e.currentTarget)}>
      <span className={styles.view} aria-hidden="true">
        {STARS.map(([x, y, s], i) => <i key={i} className={styles.star} style={{ left: x, top: y, width: s, height: s, animationDelay: `${i * 0.4}s`, transitionDelay: night ? `${0.12 + i * 0.05}s` : '0s' }} />)}
        <i className={styles.shoot} />
        <i className={`${styles.cloud} ${styles.back}`} />
        <i className={styles.cloud} />
        <span className={styles.ball}><i /><i /><i /></span>
      </span>
    </button>
  )
}
