'use client'

import Name from '@/components/ui/Name'
import { Tl } from '@/components/ui/Tl'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import styles from './StarMap.module.css'

// Every course is a constellation and every lesson is a star in it. Finished lessons
// shine gold, the next one pulses. Each star opens its lesson.

export type MapCourse = { id: string | number; title: string }
export type MapLesson = { id: string; title: string; course_id: string | number; order_index: number }

const W = 320, PER = 6, ROW = 44
const seeded = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

function Constellation({ course, lessons, done, guest }: { course: MapCourse; lessons: MapLesson[]; done: Set<string>; guest: boolean }) {
  const [on, setOn] = useState<number | null>(null)
  const seed = Number(course.id) || String(course.title).length
  const rows = Math.max(1, Math.ceil(lessons.length / PER)), H = rows * ROW + 34
  // the path winds left to right, then back
  const at = useMemo(() => lessons.map((_, i) => {
    const r = Math.floor(i / PER), c = i % PER, k = r % 2 ? PER - 1 - c : c
    return { x: 28 + (k * (W - 56)) / (PER - 1) + (seeded(seed * 9 + i) - 0.5) * 20, y: 30 + r * ROW + (seeded(seed * 5 + i * 3) - 0.5) * 24 }
  }), [lessons, seed])
  const count = lessons.filter((l) => done.has(l.id)).length
  const next = lessons.findIndex((l) => !done.has(l.id))
  const show = on ?? (next === -1 ? null : next)

  return (
    <article className={styles.card} data-full={count > 0 && count === lessons.length ? true : undefined}>
      <header>
        <h3><Link href={`/courses/${course.id}`}><Name>{course.title}</Name></Link></h3>
        <span><Tl en={lessons.length === 0 ? 'Coming soon' : guest ? `${lessons.length} stars` : `${count} of ${lessons.length}`} bn={lessons.length === 0 ? 'আসছে' : guest ? `${lessons.length}টা তারা` : `${count} / ${lessons.length}`} /></span>
      </header>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Lessons of ${course.title}`}>
        {at.slice(1).map((p, i) => {
          const lit = done.has(lessons[i].id) && done.has(lessons[i + 1].id)
          return <line key={i} x1={at[i].x} y1={at[i].y} x2={p.x} y2={p.y} className={lit ? styles.lit : styles.line} />
        })}
        {lessons.map((l, i) => {
          const ok = done.has(l.id), { x, y } = at[i]
          return (
            <Link key={l.id} href={`/lessons/${l.id}`} aria-label={`Lesson ${i + 1}: ${l.title}${ok ? ', finished' : ''}`} className={styles.star} data-ok={ok || undefined} data-next={i === next || undefined}
              onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(null)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}>
              <circle cx={x} cy={y} r="17" fill="transparent" />
              {i === next && <circle cx={x} cy={y} r="8" className={styles.pulse} />}
              {ok && <circle cx={x} cy={y} r="12" className={styles.halo} />}
              <path transform={`translate(${x} ${y})`} style={{ animationDelay: `${(i * 0.37) % 3}s` }} d="M0-8C.8-2.600 2.600-.8 8 0 2.600.8.8 2.600 0 8-.8 2.600-2.600.8-8 0-2.600-.8-.8-2.600 0-8z" />
            </Link>
          )
        })}
      </svg>
      <p>{show === null || !lessons[show] ? <Tl en={lessons.length ? 'Every star is lit. Wonderful.' : 'New lessons will appear here.'} bn={lessons.length ? 'সব তারা জ্বলছে। দারুণ।' : 'নতুন লেসন এখানে আসবে।'} /> : <>{on === null ? <Tl en={count ? 'Next: ' : 'Start: '} bn={count ? 'এরপর: ' : 'শুরু: '} /> : `${show + 1}. `}<Name>{lessons[show].title}</Name></>}</p>
    </article>
  )
}

export default function StarMap({ courses, lessons, done, guest = false }: { courses: MapCourse[]; lessons: MapLesson[]; done: Set<string>; guest?: boolean }) {
  const list = useMemo(() => courses
    .map((c) => ({ c, l: lessons.filter((x) => String(x.course_id) === String(c.id)).sort((a, b) => a.order_index - b.order_index) }))
    .sort((a, b) => b.l.filter((x) => done.has(x.id)).length - a.l.filter((x) => done.has(x.id)).length || b.l.length - a.l.length), [courses, lessons, done])
  return <div className={styles.map}>{list.map(({ c, l }) => <Constellation key={c.id} course={c} lessons={l} done={done} guest={guest} />)}</div>
}
