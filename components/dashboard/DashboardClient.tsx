'use client'

import Name from '@/components/ui/Name'
import { Tl } from '@/components/ui/Tl'
import Tx from '@/components/ui/Tx'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import MyGames from './MyGames'
import ReviewQuiz from './ReviewQuiz'
import StarMap, { type MapCourse, type MapLesson } from './StarMap'
import GoogleButton from '@/components/auth/GoogleButton'
import { WishLink } from '@/components/WishBox'
import CourseEmblem, { emblemFor } from '@/components/three/CourseEmblem'
import ui from '@/components/ui/Glass.module.css'
import styles from './dashboard.module.css'

// ============================================================
// DASHBOARD — every number is real:
//   activity_logs → time, streak, weekly bars, continue card
//   progress      → lessons done, course rings
//   quiz_attempts → quizzes, avg score, weak topics
// ============================================================

const DAILY_GOAL_MIN = 30
const FLAME = 'M12 21c-4 0-6.500-2.700-6.500-6.200 0-3.700 3-5.300 4-10.300 3.500 1.600 4.200 4 4.300 5.700.8-.5 1.300-1.300 1.500-2.300 2 1.900 3.200 4.200 3.200 6.900C18.500 18.300 16 21 12 21z'
const none = new Set<string>()

function useCountUp(target: number, ms = 1200) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setVal(target); return }
    let raf: number
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min((t - t0) / ms, 1)
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return val
}

function fmtTime(totalSec: number) {
  const h = Math.floor(totalSec / 3600)
  const m = Math.round((totalSec % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

type Stats = { lessonsDone: number; quizzes: number; perfect: boolean; streak: number; totalSec: number; courseDone: boolean }
// a badge: when it opens, what to do for it, and its drawing
const BADGES: { name: string; todo: string; d: string; test: (s: Stats) => boolean }[] = [
  { name: 'First light', todo: 'Finish one lesson', d: 'M9.500 18h5M10.500 21h3M12 3a6 6 0 0 1 3.600 10.800c-.8.6-1.100 1.200-1.100 2.200h-5c0-1-.3-1.600-1.100-2.200A6 6 0 0 1 12 3z', test: (s) => s.lessonsDone >= 1 },
  { name: 'Bookworm', todo: 'Finish 5 lessons', d: 'M4 6.500c3-1.200 5.500-1 8 .8 2.500-1.800 5-2 8-.8v11.500c-3-1.200-5.500-1-8 .8-2.500-1.800-5-2-8-.8zM12 7.300v11.500', test: (s) => s.lessonsDone >= 5 },
  { name: 'Brave', todo: 'Take your first quiz', d: 'M9 9.500a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.100-1.500 2.200M12 17.500v.1M12 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17z', test: (s) => s.quizzes >= 1 },
  { name: 'Bullseye', todo: 'Get every answer right', d: 'M12 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17zM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 11.900v.2', test: (s) => s.perfect },
  { name: 'Warm', todo: 'Study 3 days in a row', d: FLAME, test: (s) => s.streak >= 3 },
  { name: 'On fire', todo: 'Study 7 days in a row', d: FLAME, test: (s) => s.streak >= 7 },
  { name: 'Ten hours', todo: 'Study for 10 hours', d: 'M12 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17zM12 7.500V12l3 2', test: (s) => s.totalSec >= 36000 },
  { name: 'Finisher', todo: 'Finish a whole course', d: 'M7.500 4h9v5a4.500 4.500 0 0 1-9 0zM7.500 5.500H4.500c0 3 1 4.500 3.300 4.700M16.500 5.500h3c0 3-1 4.500-3.300 4.700M12 13.500V17M8.500 20h7M10 20c0-2 .7-3 2-3s2 1 2 3', test: (s) => s.courseDone },
]

/** the ring that fills while you study today */
function Goal({ min, goal }: { min: number; goal: number }) {
  const C = 2 * Math.PI * 52, k = Math.min(1, min / goal)
  const [off, setOff] = useState(C)
  useEffect(() => { const t = setTimeout(() => setOff(C * (1 - k)), 120); return () => clearTimeout(t) }, [C, k])
  return (
    <div className={styles.goal} role="img" aria-label={`${min} of ${goal} minutes today`}>
      <svg viewBox="0 0 124 124" aria-hidden="true">
        <defs><linearGradient id="goal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a5cff" /><stop offset="1" stopColor="#22d3ee" /></linearGradient></defs>
        <circle cx="62" cy="62" r="52" className={styles.track} />
        <circle cx="62" cy="62" r="52" stroke="url(#goal)" className={styles.fill} strokeDasharray={C} strokeDashoffset={off} transform="rotate(-90 62 62)" />
      </svg>
      <span><b>{min}</b><Tl en={`of ${goal} min`} bn={`/ ${goal} মিনিট`} /></span>
    </div>
  )
}

function Week({ days }: { days: { label: string; min: number; isToday: boolean }[] }) {
  const max = Math.max(30, ...days.map((d) => d.min))
  return (
    <div className={styles.week}>
      {days.map((d, i) => (
        <div key={i} data-today={d.isToday || undefined}>
          <span className={styles.min}>{d.min || ''}</span>
          <span className={styles.tube} title={`${d.min} minutes`}><i style={{ height: `${d.min ? Math.max(9, (d.min / max) * 100) : 0}%`, animationDelay: `${0.2 + i * 0.07}s` }} /></span>
          <span><Tx>{d.label}</Tx></span>
        </div>
      ))}
    </div>
  )
}
const Flame = ({ on }: { on: boolean }) => <svg viewBox="0 0 24 24" className={on ? styles.flame : styles.cold} aria-hidden="true"><path d={FLAME} /><path d="M12 20c-2 0-3.200-1.400-3.200-3.100 0-1.700 1.600-2.500 3-5 1.900 1.700 3.400 3.200 3.400 5S14 20 12 20z" /></svg>

export default function DashboardClient() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [d, setD] = useState<any>(null)
  const [showReview, setShowReview] = useState(false)
  const [isGuest, setIsGuest] = useState(false)
  const [map, setMap] = useState<{ courses: MapCourse[]; lessons: MapLesson[]; done: Set<string> }>({ courses: [], lessons: [], done: none })

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        // Guests see the same sky, with every star still waiting.
        const [{ data: courses }, { data: lessons }] = await Promise.all([
          supabase.from('courses').select('id, title'),
          supabase.from('lessons').select('id, title, course_id, order_index'),
        ])
        setMap({ courses: courses || [], lessons: lessons || [], done: none })
        setIsGuest(true)
        setLoading(false)
        return
      }

      const [{ data: profileData }, { data: logs }, { data: prog }, { data: attempts }, { data: lessons }, { data: courses }, { data: steps }] =
        await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).single(),
          supabase.from('activity_logs').select('lesson_id, course_id, duration_seconds, ended_at, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(600),
          supabase.from('progress').select('lesson_id, course_id, created_at').eq('user_id', user.id).eq('status', 'completed'),
          supabase.from('quiz_attempts').select('score, total_questions, wrong_topic_tags, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(60),
          supabase.from('lessons').select('id, title, course_id, order_index'),
          supabase.from('courses').select('id, title'),
          // journey steps count as study days too; before journey_practice.sql is run this is simply empty
          supabase.from('learn_steps').select('done_at').eq('user_id', user.id),
        ])

      // somebody who came with Google may not have typed a name here
      setProfile({ ...profileData, name: profileData?.name || user.user_metadata?.full_name || user.user_metadata?.name })

      const L = logs || [], P = prog || [], A = attempts || [], LS = lessons || [], CS = courses || []
      const dayKey = (x: string | Date) => { const dt = new Date(x); return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}` }

      // time
      const totalSec = L.reduce((s, r) => s + (r.duration_seconds || 0), 0)
      const todayKey = dayKey(new Date())
      const todaySec = L.filter((r) => dayKey(r.created_at) === todayKey).reduce((s, r) => s + (r.duration_seconds || 0), 0)

      // streak (consecutive days with activity, counting today or starting yesterday)
      const days = new Set([...L.map((r) => dayKey(r.created_at)), ...(steps || []).map((r) => dayKey(r.done_at))])
      let streak = 0
      const cursor = new Date()
      if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
      while (days.has(dayKey(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1) }

      // weekly bars (last 7 days, oldest → newest)
      const week: { label: string; min: number; isToday: boolean }[] = []
      for (let i = 6; i >= 0; i--) {
        const day = new Date(); day.setDate(day.getDate() - i)
        const k = dayKey(day)
        const sec = L.filter((r) => dayKey(r.created_at) === k).reduce((s, r) => s + (r.duration_seconds || 0), 0)
        week.push({ label: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][day.getDay()], min: Math.round(sec / 60), isToday: i === 0 })
      }

      // quiz stats
      const quizzes = A.length
      const sumScore = A.reduce((s, a) => s + (a.score || 0), 0)
      const sumTotal = A.reduce((s, a) => s + (a.total_questions || 0), 0)
      const avgPct = sumTotal > 0 ? Math.round((sumScore / sumTotal) * 100) : 0
      const perfect = A.some((a) => a.total_questions > 0 && a.score === a.total_questions)

      // weak topics (recent attempts)
      const tagCount: Record<string, number> = {}
      A.slice(0, 20).forEach((a) => (a.wrong_topic_tags || []).forEach((t: string) => { if (t) tagCount[t] = (tagCount[t] || 0) + 1 }))
      const weakTopics = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t)

      // course rings
      const totalByCourse: Record<string, number> = {}
      LS.forEach((l) => { totalByCourse[l.course_id] = (totalByCourse[l.course_id] || 0) + 1 })
      const doneByCourse: Record<string, number> = {}
      P.forEach((p) => { doneByCourse[p.course_id] = (doneByCourse[p.course_id] || 0) + 1 })
      const rings = Object.entries(doneByCourse)
        .map(([cid, done]) => ({
          label: CS.find((c) => String(c.id) === String(cid))?.title || 'Course',
          pct: totalByCourse[cid] ? (done / totalByCourse[cid]) * 100 : 0,
          done, total: totalByCourse[cid] || 0,
        }))
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 3)
      const courseDone = rings.some((r) => r.total > 0 && r.done >= r.total)

      setMap({ courses: CS, lessons: LS, done: new Set(P.map((p) => p.lesson_id)) })

      // continue card
      const lastLog = L.find((r) => r.lesson_id)
      let cont: any = null
      if (lastLog) {
        const lesson = LS.find((l) => l.id === lastLog.lesson_id)
        if (lesson) {
          const course = CS.find((c) => String(c.id) === String(lesson.course_id))
          const done = doneByCourse[lesson.course_id] || 0
          const total = totalByCourse[lesson.course_id] || 0
          cont = { lessonId: lesson.id, title: lesson.title, course: course?.title || '', idx: lesson.order_index, total, pct: total ? Math.round((done / total) * 100) : 0 }
        }
      }

      setD({ totalSec, todaySec, streak, week, quizzes, avgPct, perfect, weakTopics, rings, courseDone, cont, lessonsDone: P.length })
      setLoading(false)
    }
    load()
  }, [router])

  const lessonsUp = useCountUp(d?.lessonsDone || 0)
  const quizzesUp = useCountUp(d?.quizzes || 0)
  const avgUp = useCountUp(d?.avgPct || 0)
  const total = map.lessons.length

  if (loading || (!isGuest && !d)) {
    return <div className={`${ui.wrap} ${styles.wrap}`}><p className={styles.wait} role="status"><Tx>Lighting your stars…</Tx></p></div>
  }

  if (isGuest) {
    return (
      <div className={`${ui.wrap} ${styles.wrap}`}>
        <section className={styles.welcome}>
          <div>
            <h1 className={ui.title}><Tl en={total ? `${total} stars are waiting for you` : 'Your sky is waiting for you'} bn={total ? `${total}টা তারা তোমার অপেক্ষায়` : 'তোমার আকাশ অপেক্ষায়'} /></h1>
            <p className={ui.lead}><Tx>Every star below is a lesson. Open any of them now, no account needed. Log in, and each one you finish turns gold and stays gold.</Tx></p>
            <Link href="/courses" className={styles.button}><Tx>Browse the courses</Tx></Link>
          </div>
          <div className={`${ui.glass} ${styles.join}`}>
            <h2><Tx>Keep your progress</Tx></h2>
            <GoogleButton />
            <div className={styles.two}><Link href="/login"><Tx>Log in</Tx></Link><Link href="/signup"><Tx>Create account</Tx></Link></div>
          </div>
        </section>

        <section className={styles.section}><h2><Tx>Pick a star</Tx></h2><StarMap courses={map.courses} lessons={map.lessons} done={map.done} guest /></section>

        <section className={styles.section}>
          <h2><Tx>What you get when you log in</Tx></h2>
          <p className={styles.sample}><Tx>These three are examples, not your numbers.</Tx></p>
          <div className={styles.three}>
            <div className={`${ui.glass} ${styles.card}`}><h3><Tx>A goal for today</Tx></h3><Goal min={18} goal={DAILY_GOAL_MIN} /></div>
            <div className={`${ui.glass} ${styles.card}`}><h3><Tx>Your week</Tx></h3><Week days={['Th', 'Fr', 'Sa', 'Su', 'Mo', 'Tu', 'We'].map((label, i) => ({ label, min: [12, 25, 0, 34, 28, 41, 18][i], isToday: i === 6 }))} /></div>
            <div className={`${ui.glass} ${styles.card}`}><h3><Tx>Topics to fix</Tx></h3><p><Tx>Wrong quiz answers are remembered, and you get a short quiz made only from them.</Tx></p><div className={styles.chips}><span>Pointers</span><span>Recursion</span><span>Joins</span></div></div>
          </div>
        </section>
      </div>
    )
  }

  const hour = new Date().getHours()
  const greet = hour < 5 ? 'Still awake' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const first = String(profile?.name || '').trim().split(/\s+/)[0]
  const todayMin = Math.round(d.todaySec / 60)
  const left = DAILY_GOAL_MIN - todayMin

  return (
    <div className={`${ui.wrap} ${styles.wrap}`}>
      <header className={styles.hello}>
        <div>
          <h1 className={ui.title}><Tx>{greet}</Tx>{first ? `, ${first}` : ''}</h1>
          <p className={ui.lead}><Tl en={left <= 0 ? `Goal reached: ${todayMin} minutes today. Anything more is a bonus.` : todayMin > 0 ? `${todayMin} minutes done. ${left} more and today counts.` : 'One small lesson is enough to start the day.'} bn={left <= 0 ? `লক্ষ্য পূরণ: আজ ${todayMin} মিনিট। এর বেশি সবই বোনাস।` : todayMin > 0 ? `${todayMin} মিনিট হয়েছে। আর ${left} মিনিট হলেই আজকের দিন পূর্ণ।` : 'দিন শুরু করতে একটা ছোট লেসনই যথেষ্ট।'} /></p>
        </div>
        <div className={`${ui.glass} ${styles.streak}`}><Flame on={d.streak > 0} /><span><b>{d.streak}</b><Tx>{d.streak === 1 ? 'day in a row' : 'days in a row'}</Tx></span></div>
      </header>

      <div className={styles.top}>
        <section className={`${ui.glass} ${styles.card} ${styles.go}`}>
          {d.cont ? (
            <>
              <div>
                <h2><Name>{d.cont.title}</Name></h2>
                <p>{d.cont.course}{d.cont.total ? <>, <Tl en={`lesson ${d.cont.idx} of ${d.cont.total}`} bn={`${d.cont.total}টার মধ্যে লেসন ${d.cont.idx}`} /></> : ''}</p>
                <div className={styles.bar} role="img" aria-label={`${d.cont.pct} percent of the course finished`}><i style={{ width: `${d.cont.pct}%` }} /></div>
                <Link href={`/lessons/${d.cont.lessonId}`} className={styles.button}><Tx>Continue this lesson</Tx></Link>
              </div>
              <CourseEmblem kind={emblemFor(d.cont.course)} className={styles.emblem} />
            </>
          ) : (
            <>
              <div><h2><Tx>Light your first star</Tx></h2><p><Tx>Pick any course. The first lesson takes a few minutes.</Tx></p><Link href="/courses" className={styles.button}><Tx>Pick a course</Tx></Link></div>
              <CourseEmblem kind="code" className={styles.emblem} />
            </>
          )}
        </section>
        <section className={`${ui.glass} ${styles.card}`}><h2><Tx>Today</Tx></h2><Goal min={todayMin} goal={DAILY_GOAL_MIN} /></section>
        <section className={`${ui.glass} ${styles.card}`}><h2><Tx>This week, in minutes</Tx></h2><Week days={d.week} /></section>
      </div>

      <MyGames />

      <section className={styles.section}>
        <h2><Tx>Your sky</Tx></h2>
        <p className={styles.sample}><Tl en={d.lessonsDone ? `${d.lessonsDone} of ${total} stars are gold.` : `${total} stars, all waiting for you.`} bn={d.lessonsDone ? `${total}টার মধ্যে ${d.lessonsDone}টা তারা সোনালি।` : `${total}টা তারা, সব তোমার অপেক্ষায়।`} /></p>
        <StarMap courses={map.courses} lessons={map.lessons} done={map.done} />
      </section>

      <div className={styles.top}>
        <section className={`${ui.glass} ${styles.card} ${styles.fix}`}>
          <h2><Tx>Topics to fix</Tx></h2>
          {d.weakTopics.length > 0 ? (
            <>
              <p><Tx>From your wrong quiz answers. A short quiz made only from these:</Tx></p>
              <div className={styles.chips}>{d.weakTopics.map((t: string) => <span key={t}>{t}</span>)}</div>
              <button type="button" className={styles.button} onClick={() => setShowReview(true)}><Tx>Start the review quiz</Tx></button>
            </>
          ) : <><p><Tx>Nothing here yet. Take a quiz, and the topics you miss will wait here for a second try.</Tx></p><Link href="/question-bank" className={styles.button}><Tx>Take a quiz</Tx></Link></>}
        </section>
        <section className={`${ui.glass} ${styles.card} ${styles.wide}`}>
          <h2><Tx>All together</Tx></h2>
          <dl className={styles.stats}>
            <div><dt><Tx>studied</Tx></dt><dd>{fmtTime(d.totalSec)}</dd></div>
            <div><dt><Tx>{d.lessonsDone === 1 ? 'lesson finished' : 'lessons finished'}</Tx></dt><dd>{lessonsUp}</dd></div>
            <div><dt><Tx>{d.quizzes === 1 ? 'quiz taken' : 'quizzes taken'}</Tx></dt><dd>{quizzesUp}</dd></div>
            <div><dt><Tx>average score</Tx></dt><dd>{d.quizzes ? `${avgUp}%` : 'none yet'}</dd></div>
          </dl>
        </section>
      </div>
      {showReview && <ReviewQuiz tags={d.weakTopics} onClose={() => setShowReview(false)} />}

      <section className={styles.section}>
        <h2><Tx>Badges</Tx></h2>
        <ul className={styles.badges}>
          {BADGES.map((b) => {
            const ok = b.test(d)
            return <li key={b.name} data-ok={ok || undefined}><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d={b.d} /></svg></span><strong><Tx>{b.name}</Tx></strong><small>{ok ? 'You have it' : b.todo}</small></li>
          })}
        </ul>
      </section>

      <section className={`${ui.glass} ${styles.wish}`}>
        <div><h2><Tx>What should come next?</Tx></h2><p><Tx>A lesson, a tool, a fix. Write one sentence and it goes straight to the student who builds this site.</Tx></p></div>
        <WishLink className={styles.button}><Tx>Make a wish</Tx></WishLink>
      </section>
    </div>
  )
}
