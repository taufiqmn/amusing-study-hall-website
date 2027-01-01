import Name from '@/components/ui/Name'
import { Tl } from '@/components/ui/Tl'
import Tx from '@/components/ui/Tx'
import Link from 'next/link'
import Footer from '@/components/Footer'
import ui from '@/components/ui/Glass.module.css'
import { LiquidLayer } from '@/components/ui/Liquid'
import CourseEmblem from '@/components/three/CourseEmblem'
import styles from './CoursesList.module.css'

type Course = { id: number | string; title?: string; category?: string; subject?: string }

// Coding courses first, then the rest. The colour matches the Question Bank.
const KINDS: { re: RegExp; order: number; from: string; to: string; mark: string }[] = [
  { re: /^algorithm/i, order: 3.5, from: '#b45309', to: '#fbbf24', mark: 'M8 20L18 9L31 13L32 28L19 32L8 20M18 9L19 32' },
  { re: /data ?structure|dsa|algorithm/i, order: 3, from: '#db2777', to: '#f472b6', mark: 'M8 24h24M8 17h24M8 10h24' },
  { re: /\bc\b|c programming/i, order: 1, from: '#0369a1', to: '#22b8e0', mark: 'M15 12l-8 8 8 8M25 12l8 8-8 8' },
  { re: /python/i, order: 0, from: '#5b21d6', to: '#9a7bff', mark: 'M8 11h18M14 18h16M20 25h12M8 32h14' },
  { re: /java/i, order: 2, from: '#c2410c', to: '#f59e0b', mark: 'M15 10c-6 0-2 10-8 10 6 0 2 10 8 10M25 10c6 0 2 10 8 10-6 0-2 10-8 10' },
  { re: /database|sql|oracle/i, order: 4, from: '#0f766e', to: '#3cc4a0', mark: 'M8 11c0-5 24-5 24 0s-24 5-24 0v18c0 5 24 5 24 0V11M8 20c0 5 24 5 24 0' },
  { re: /matrix|algebra|math/i, order: 6, from: '#6d28d9', to: '#a855f7', mark: 'M12 8H8v24h4M28 8h4v24h-4M16 16h.1M24 16h.1M16 24h.1M24 24h.1' },
]
const OTHER = { order: 5, from: '#4338ca', to: '#818cf8', mark: 'M9 9h22v22H9z' }
const kindOf = (c: Course) => KINDS.find((k) => k.re.test(c.title || '')) ?? OTHER

export default function CoursesListClient({ courses, counts }: { courses: Course[]; counts: Record<string, number> }) {
  const list = [...courses].sort((a, b) => kindOf(a).order - kindOf(b).order)
  return (
    <div className={ui.wrap}>
      <div className={styles.top}>
        <div>
          <h1 className={ui.title}><Tx>Pick a course and press Run</Tx></h1>
          <p className={ui.lead}><Tx>Free lessons where the code really moves: step through programs, play with small animations, then test yourself.</Tx></p>
        </div>
        <CourseEmblem kind="code" className={styles.emblem} />
      </div>
      <div className={styles.grid}>
        {list.map((c) => {
          const k = kindOf(c), n = counts[c.id] || 0
          return (
            <Link key={c.id} href={`/courses/${c.id}`} data-glass className={`${ui.glass} ${ui.tilt} ${ui.liquid} ${styles.card}`}>
              <LiquidLayer kind="card" />
              <span className={styles.badge} style={{ background: `linear-gradient(145deg, ${k.to}, ${k.from})` }}>
                <svg viewBox="0 0 40 40" aria-hidden="true"><path d={k.mark} /></svg>
              </span>
              <strong><Name>{String(c.title ?? '')}</Name></strong>
              <span className={styles.subject}>{c.subject || c.category}</span>
              <span className={styles.foot}>
                <span>{n ? <Tl en={`${n} ${n === 1 ? 'lesson' : 'lessons'}`} bn={`${n}টা লেসন`} /> : <Tx>Lessons coming soon</Tx>}</span>
                <span className={styles.go}><Tx>{n ? 'Open course' : 'View course'}</Tx></span>
              </span>
            </Link>
          )
        })}
      </div>
      {list.length === 0 && <p className={ui.lead}><Tx>Courses could not be loaded. Refresh the page to try again.</Tx></p>}
      <Footer />
    </div>
  )
}
