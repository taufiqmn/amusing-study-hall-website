'use client'

import Name from '@/components/ui/Name'
import { Tl } from '@/components/ui/Tl'
import Tx from '@/components/ui/Tx'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Space_Grotesk } from 'next/font/google'
import styles from './Landing.module.css'
import StudyHero from '@/components/three/StudyHero'
import { WishLink } from '@/components/WishBox'
import JourneyBanner from './JourneyBanner'
import ToolsShowcase from './ToolsShowcase'
import { TOOLS } from '@/components/tools/registry'

const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '700'] })

// UNIVERSAL landing: nothing here is hardcoded to one course.
// Counts, topics and course cards come from the database via props —
// add a course or lesson in Supabase and this page updates itself.

type Stats = { courses: number; lessons: number; quizzes: number }

const FALLBACK_TOPICS = ['Matrices', 'C Programming', 'Databases', 'Data Structures', 'Algorithms', 'SQL']

const COURSE_EMOJI: [RegExp, string][] = [
  [/matrix|algebra|math/i, '📐'],
  [/python/i, '🐍'],
  [/java/i, '☕'],
  [/\bc\b|programming|code/i, '💻'],
  [/^algorithm/i, '🧭'],
  [/data ?structure|dsa|algorithm/i, '🧠'],
  [/database|sql|oracle/i, '🗄️'],
]
const emojiFor = (title: string) => COURSE_EMOJI.find(([re]) => re.test(title))?.[1] || '📘'

function Marquee({ topics }: { topics: string[] }) {
  const list = topics.length >= 4 ? topics : FALLBACK_TOPICS
  const items = [...list, ...list]
  return (
    <div className={styles.marquee} aria-hidden="true">
      <div className={styles.marqueeTrack}>
        {items.map((t, i) => (
          <span key={i}>
            {t} <em> ✦</em>
          </span>
        ))}
      </div>
    </div>
  )
}

export function CourseHighlights({ courses, lessonCounts }: { courses: any[]; lessonCounts: Record<string, number> }) {
  if (!courses || courses.length === 0) return null
  return (
    <section className={styles.highlights}>
      <p className={styles.stopTag} style={{ textAlign: 'center' }}><Tx>Pick your path</Tx></p>
      <h2 className={`${styles.chapterTitle} ${grotesk.className}`} style={{ textAlign: 'center', margin: '0 auto 8px' }}>
        <Tl en={`${courses.length} courses — and growing`} bn={`${courses.length}টা কোর্স, আরও আসছে`} />
      </h2>
      <p className={styles.highlightsSub}><Tx>Every course: interactive lessons, three-level quizzes, and live tools.</Tx></p>
      <div className={styles.highlightGrid}>
        {courses.map((c) => (
          <Link key={c.id} href={`/courses/${c.id}`} className={styles.highlightCard}>
            <span className="shine-overlay" aria-hidden="true" />
            <span className={styles.hlEmoji}>{emojiFor(String(c.title || ''))}</span>
            <span className={styles.hlCat}>{c.category || c.subject || 'Course'}</span>
            <span className={styles.hlTitle}><Name>{String(c.title || '')}</Name></span>
            <span className={styles.hlMeta}>
              <Tl en={`${lessonCounts[c.id] ? `${lessonCounts[c.id]} lessons` : 'New'}, free`} bn={`${lessonCounts[c.id] ? `${lessonCounts[c.id]}টা লেসন` : 'নতুন'}, ফ্রি`} />
            </span>
            <span className={styles.hlGo}><Tx>Start →</Tx></span>
          </Link>
        ))}
      </div>
    </section>
  )
}

const Stop = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength={1} d={d} /></svg>

export default function Landing({
  courses = [],
  stats = { courses: 0, lessons: 0, quizzes: 0 },
  topics = [],
  lessonCounts = {},
  isLoggedIn = false,
}: {
  courses?: any[]
  stats?: Stats
  topics?: string[]
  lessonCounts?: Record<string, number>
  isLoggedIn?: boolean
}) {
  const pathRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const onScroll = () => {
      const el = pathRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const total = rect.height - vh * 0.4
      const scrolled = Math.min(Math.max(vh * 0.6 - rect.top, 0), total)
      const progress = total > 0 ? scrolled / total : 0
      el.style.setProperty('--path-progress', progress.toFixed(4))
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add(styles.lit)),
      { threshold: 0.35 }
    )
    document.querySelectorAll(`.${styles.chapter}`).forEach((el) => observer.observe(el))

    if (!reduce) {
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
    } else if (pathRef.current) {
      pathRef.current.style.setProperty('--path-progress', '1')
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  return (
    <div>
      {/* ---------- SPLIT HERO ---------- */}
      <section className={styles.heroSplit}>
        <div className={styles.heroLeft}>
          <h1 className={`${styles.headline} ${styles.headlineLeft} ${grotesk.className}`}>
            <span className={styles.line}><span><Tx>Study like</Tx></span></span>
            <span className={styles.line}><span><Tx>it&apos;s a</Tx>{' '}<em className={styles.gold} style={{ fontStyle: 'normal' }}><Tx>game</Tx></em>,</span></span>
            <span className={styles.line}><span><Tx>learn like a</Tx>{' '}<em className={styles.accentText} style={{ fontStyle: 'normal' }}><Tx>pro</Tx></em>.</span></span>
          </h1>
          <p className={styles.subLeft}>
            <Tx>Interactive lessons, live algorithm machines, and quizzes at three levels — across math, programming, databases and more. No fees. No ads. Just study.</Tx>
          </p>
          <div className={styles.ctaRowLeft}>
            {isLoggedIn ? (
              <>
                <Link href="/dashboard" className={styles.ctaPrimary}><Tx>Continue in your dashboard →</Tx></Link>
                <Link href="/courses" className={styles.ctaGhost}><Tx>Browse courses</Tx></Link>
              </>
            ) : (
              <>
                <Link href="/courses" className={styles.ctaPrimary}><Tx>Start learning free →</Tx></Link>
                <Link href="/signup" className={styles.ctaGhost}><Tx>Create account</Tx></Link>
              </>
            )}
          </div>
          <div className={styles.statChips}>
            <div className={styles.statChip}><b>{stats.courses}</b><span><Tx>courses</Tx></span></div>
            <div className={styles.statChip}><b>{stats.lessons}</b><span><Tx>lessons</Tx></span></div>
            <div className={styles.statChip}><b>{stats.quizzes}+</b><span><Tx>quiz questions</Tx></span></div>
            <div className={styles.statChip}><b>{TOOLS.length}</b><span><Tx>live tools</Tx></span></div>
          </div>
        </div>

        <div className={styles.heroRight}><StudyHero /></div>
      </section>

      <Marquee topics={topics} />

      <ToolsShowcase />

      <JourneyBanner />

      <CourseHighlights courses={courses} lessonCounts={lessonCounts} />

      {/* ---------- THE PATH ---------- */}
      <div className={styles.pathWrap} ref={pathRef}>
        <div className={styles.pathLine}><div className={styles.pathFill} /></div>
        <div className={styles.pathOrb} aria-hidden="true" />

        <section className={styles.chapter}>
          <div className={`${styles.panel} ${styles.fromLeft}`}>
            <p className={styles.stopTag}><Tx>Stop 1 — Learn</Tx></p>
            <h2 className={`${styles.chapterTitle} ${grotesk.className}`}><Tx>Lessons you can touch</Tx></h2>
            <p className={styles.chapterText}>
              <Tx>Every topic is a story with expandable steps, click-to-reveal answers, and quick checkpoints that clear confusion before you scroll on.</Tx>
            </p>
          </div>
          <div className={styles.stopCol}><div className={styles.bulb}><div className={styles.bulbGlow} /><Stop d="M9.5 18h5M10.500 21h3M12 3a6 6 0 0 1 3.600 10.800c-.8.6-1.100 1.200-1.100 2.200h-5c0-1-.3-1.600-1.100-2.200A6 6 0 0 1 12 3z" /></div></div>
          <div className={`${styles.mock} ${styles.mockRight}`}>
            <div className={styles.card}>
              <div className={styles.mockRow}>▸ 1. The hook</div>
              <div className={styles.mockRow}>▾ 2. The core idea</div>
              <div className={styles.mockRow} style={{ opacity: 0.75 }}>✋ Quick check <span style={{ color: 'var(--accent)' }}>answer to continue</span></div>
              <div className={styles.mockRow}>▸ 3. Try it yourself</div>
            </div>
          </div>
        </section>

        <section className={styles.chapter}>
          <div className={`${styles.mock} ${styles.mockLeft}`}>
            <div className={styles.card}>
              <p style={{ fontSize: 12, fontWeight: 800, margin: '0 0 10px' }}>Q3 · medium</p>
              <div className={`${styles.mockRow} ${styles.mockCorrect}`}>✓ Correct answer</div>
              <div className={`${styles.mockRow} ${styles.mockWrong}`}>✗ Close, but no</div>
              <div className={styles.mockRow}>Another option</div>
              <p style={{ fontSize: 11.5, margin: '10px 0 0', opacity: 0.7 }}>📌 Weak topics are saved for review</p>
            </div>
          </div>
          <div className={styles.stopCol}><div className={styles.bulb}><div className={styles.bulbGlow} /><Stop d="M5 12.500l4.500 4.500L19 7.500" /></div></div>
          <div className={`${styles.panel} ${styles.fromRight}`}>
            <p className={styles.stopTag}><Tx>Stop 2 — Practice</Tx></p>
            <h2 className={`${styles.chapterTitle} ${grotesk.className}`}><Tx>Easy. Medium. Hard.</Tx></h2>
            <p className={styles.chapterText}>
              <Tx>Quizzes on every lesson at three levels, plus long questions with step-by-step solutions — covering normal cases, tricky cases and exceptions.</Tx>
            </p>
          </div>
        </section>

        <section className={styles.chapter}>
          <div className={`${styles.panel} ${styles.fromLeft}`}>
            <p className={styles.stopTag}><Tx>Stop 3 — Play</Tx></p>
            <h2 className={`${styles.chapterTitle} ${grotesk.className}`}><Tx>Machines, not just pages</Tx></h2>
            <p className={styles.chapterText}>
              <Tl en={`Watch algorithms run line by line, then sort, search and build trees with your own mouse and see your score. ${TOOLS.length} live tools, and more arriving with every course.`} bn={`অ্যালগরিদমকে লাইন ধরে চলতে দেখো, তারপর মাউস দিয়ে নিজে সাজাও, খোঁজো, গাছ বানাও আর স্কোর দেখো। ${TOOLS.length}টা টুল, আরও আসছে।`} />
            </p>
          </div>
          <div className={styles.stopCol}><div className={styles.bulb}><div className={styles.bulbGlow} /><Stop d="M8.500 8 4 12l4.500 4M15.500 8l4.500 4-4.500 4M13.500 5.500l-3 13" /></div></div>
          <div className={`${styles.mock} ${styles.mockRight}`}>
            <div className={styles.terminal}>
              <div style={{ marginBottom: 10 }}>
                <span className={styles.dot} style={{ background: '#e25c5c' }} />
                <span className={styles.dot} style={{ background: '#fbbf24' }} />
                <span className={styles.dot} style={{ background: '#4FC3A1' }} />
              </div>
              <div className={styles.termLine}><span className={styles.termAccent}>for</span> (int i = 0; i &lt; 3; i++) {'{'}</div>
              <div className={`${styles.termLine} ${styles.hlLine}`}>&nbsp;&nbsp;printf(&quot;%d &quot;, i); <span style={{ opacity: 0.55 }}>← i = 1</span></div>
              <div className={styles.termLine}>{'}'}</div>
              <div className={styles.termLine}>&nbsp;</div>
              <div className={styles.termLine}><span className={styles.termOk}>output:</span> 0 1 _</div>
            </div>
          </div>
        </section>

        <section className={styles.chapter}>
          <div className={`${styles.mock} ${styles.mockLeft}`}>
            <div className={styles.card}>
              <div className={styles.mockLabel}><span>Course progress</span><span>78%</span></div>
              <div className={styles.progressBar}><div className={styles.progressFill} style={{ ['--w' as any]: '78%' }} /></div>
              <div className={styles.mockLabel}><span>Another course</span><span>45%</span></div>
              <div className={styles.progressBar}><div className={styles.progressFill} style={{ ['--w' as any]: '45%' }} /></div>
              <div className={styles.mockLabel}><span>Next course</span><span>20%</span></div>
              <div className={styles.progressBar}><div className={styles.progressFill} style={{ ['--w' as any]: '20%' }} /></div>
              <p style={{ fontSize: 11.5, margin: '10px 0 0', opacity: 0.7 }}>⏱ Study time tracked automatically</p>
            </div>
          </div>
          <div className={styles.stopCol}><div className={styles.bulb}><div className={styles.bulbGlow} /><Stop d="M4 19V5M4 19h16M7.500 15l3.500-4 3 2.500L19 7.500" /></div></div>
          <div className={`${styles.panel} ${styles.fromRight}`}>
            <p className={styles.stopTag}><Tx>Stop 4 — Track</Tx></p>
            <h2 className={`${styles.chapterTitle} ${grotesk.className}`}><Tx>Your progress, lit up</Tx></h2>
            <p className={styles.chapterText}>
              <Tl en={`Every finished lesson lights a star on your road map, across ${stats.courses > 0 ? `all ${stats.courses} courses` : 'every course'}, with more stars appearing as new lessons arrive.`} bn={`প্রতিটা শেষ করা লেসন তোমার রোড ম্যাপে একটা তারা জ্বালায়, ${stats.courses > 0 ? `${stats.courses}টা কোর্স জুড়ে` : 'সব কোর্সে'}। নতুন লেসন এলে তারাও বাড়ে।`} />
            </p>
          </div>
        </section>
      </div>

      {/* ---------- FINALE ---------- */}
      <section className={styles.finale}>
        <h2 className={`${styles.finaleTitle} ${grotesk.className}`}>
          <Tl en="What should we build" bn="এরপর কী" /> <span className={styles.gold}><Tl en="next" bn="বানাব" /></span>?
        </h2>
        <p className={styles.finaleSub}><Tx>This site is free and made by one student. The next lesson, tool or fix can be your idea.</Tx></p>
        <div className={styles.ctaRow} style={{ opacity: 1, animation: 'none' }}>
          <Link href="/courses" className={styles.ctaGhost}><Tx>Browse courses</Tx></Link>
          <WishLink className={styles.ctaPrimary}><Tx>Make a wish</Tx></WishLink>
        </div>
      </section>
    </div>
  )
}
