'use client'

import Link from 'next/link'
import ui from '@/components/ui/Glass.module.css'
import Footer from '@/components/Footer'
import { useT } from '@/lib/lang'
import { useSteps } from '@/lib/progress'
import CourseTabs from './CourseTabs'
import { JOURNEYS, journeyHref, type Journey } from './tracks'
import styles from './Journey.module.css'

// The road map: a lit road that winds from stop to stop.
const ICONS: Record<string, string> = {
  ready: 'M12 3v11M7.500 10l4.500 4.500L16.500 10M5 19.500h14', print: 'M4 5.500h16v10H11l-4.500 4v-4H4z', variables: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', math: 'M7 4v6M4 7h6M14 7h6M5 15l4 4M9 15l-4 4M14 15h6M14 19h6',
  input: 'M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v3.500', strings: 'M5 18l4.500-12h1L15 18M6.500 14h7M17 18v-6a2 2 0 0 1 3-1.700', if: 'M12 20v-6M12 14L5 7M12 14l7-7M5 11V7h4M19 11V7h-4', for: 'M19 12a7 7 0 1 1-2.200-5.100M19 4v4h-4', while: 'M7 4h10M7 20h10M8 4c0 5 8 6 8 8s-8 3-8 8M16 4c0 5-8 6-8 8',
  loops: 'M19 12a7 7 0 1 1-2.200-5.100M19 4v4h-4', arrays: 'M3 8h18v8H3zM9 8v8M15 8v8', pointers: 'M4 7h7v10H4zM14 12h7M18 9l3 3-3 3M7.500 12h.1',
  lists: 'M9 6h11M9 12h11M9 18h11M4.500 6h.1M4.500 12h.1M4.500 18h.1', functions: 'M8 4c-3 0-1 8-4 8 3 0 1 8 4 8M16 4c3 0 1 8 4 8-3 0-1 8-4 8', dict: 'M5 5c3-1 5-.8 7 .8 2-1.600 4-1.800 7-.8v13c-3-1-5-.8-7 .8-2-1.600-4-1.800-7-.8zM12 5.800V19', project: 'M7.500 8h9a4.500 4.500 0 0 1 4.500 4.500c0 6-4 6-5.500 3h-7c-1.500 3-5.500 3-5.500-3A4.500 4.500 0 0 1 7.500 8zM8 11v3M6.500 12.500h3M16 12h.1',
}
const GAP = 148, X = [30, 66, 74, 40, 24]
const at = (i: number) => ({ x: X[i % X.length], y: 74 + i * GAP })

export default function JourneyMap({ journey: j }: { journey: Journey }) {
  const t = useT()
  const steps = useSteps()
  const done = j.stops.map((s) => s.steps.filter((x) => steps[`${j.id}/${s.id}-${x.id}`]).length)
  const here = Math.max(0, j.stops.findIndex((s, i) => done[i] < s.steps.length))
  const all = j.stops.every((s, i) => done[i] === s.steps.length)
  const lit = done.reduce((a, c) => a + c, 0)
  const H = at(j.stops.length - 1).y + 90
  const road = j.stops.slice(1).reduce((d, _, i) => { const a = at(i), c = at(i + 1); return `${d}C${a.x} ${a.y + GAP * 0.55} ${c.x} ${c.y - GAP * 0.55} ${c.x} ${c.y}` }, `M${at(0).x} ${at(0).y}`)
  return (
    <div className={ui.wrap}>
      <CourseTabs here="journey" lang={j.id} />
      <nav className={styles.langs} aria-label={t({ en: 'Language', bn: 'কোন ভাষা' })}>{Object.values(JOURNEYS).map((x) => <Link key={x.id} href={journeyHref(x.id)} aria-current={x.id === j.id ? 'page' : undefined}>{x.name}</Link>)}</nav>
      <header className={styles.mapTop}>
        <div>
          <h1 className={ui.title}>{t(j.title)}</h1>
          <p className={ui.lead}>{t(j.lead, { n: j.count })}</p>
        </div>
        <div className={styles.go}>
          <Link href={journeyHref(j.id, j.stops[all ? 0 : here].id)} className={styles.main}>{t(all ? { en: 'Walk it again', bn: 'আবার হাঁটো' } : lit ? { en: 'Continue: {x}', bn: 'চালিয়ে যাও: {x}' } : { en: 'Start here', bn: 'এখান থেকে শুরু' }, { x: t(j.stops[here].title) })}</Link>
          <span>{t({ en: '{n} of {m} stars', bn: '{m}টার মধ্যে {n}টা তারা' }, { n: lit, m: j.count })}</span>
        </div>
      </header>
      <div className={styles.map} style={{ height: H }}>
        <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={road} className={styles.roadGlass} /><path d={road} className={styles.roadEdge} />
          <path d={road} className={styles.roadLit} pathLength={j.stops.length - 1} strokeDasharray={`${all ? j.stops.length : here} ${j.stops.length * 2}`} />
        </svg>
        <ol>
          {j.stops.map((s, i) => {
            const p = at(i), full = done[i] === s.steps.length
            return (
              <li key={s.id} style={{ left: `${p.x}%`, top: p.y }} data-side={p.x > 50 ? 'left' : 'right'} data-full={full || undefined} data-here={(!all && i === here) || undefined}>
                <Link href={journeyHref(j.id, s.id)}>
                  <span className={styles.coin}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[s.id]} /></svg></span>
                  <span className={styles.name}><strong>{t(s.title)}</strong><span>{t(s.line)}</span><span className={styles.dots} aria-label={t({ en: '{n} of {m} steps', bn: '{m}টার মধ্যে {n}টা ধাপ' }, { n: done[i], m: s.steps.length })}>{s.steps.map((x) => <i key={x.id} data-lit={!!steps[`${j.id}/${s.id}-${x.id}`] || undefined} />)}</span></span>
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
      <p className={styles.fine}>{t({ en: 'Your stars are saved in this browser. Log in, and they are saved in your account too.', bn: 'তোমার তারাগুলো এই ব্রাউজারে জমা থাকে। লগ ইন করলে তোমার অ্যাকাউন্টেও জমা হয়।' })}</p>
      <Footer />
    </div>
  )
}
