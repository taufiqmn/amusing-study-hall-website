'use client'

import Name from '@/components/ui/Name'
import { Tl } from '@/components/ui/Tl'
import Tx from '@/components/ui/Tx'
import { useEffect, useState } from 'react'
import GlassPage from '@/components/ui/GlassPage'
import Footer from '@/components/Footer'
import ui from '@/components/ui/Glass.module.css'
import ExamQuiz from '@/components/ExamQuiz'
import { supabase } from '@/lib/supabase'

// QUESTION BANK flow:
// 1) pick a COURSE (color blocks)
// 2) pick a mode: a specific LESSON's quiz, or the FULL COURSE exam
// 3) pick difficulty → exam runs (30 random Qs for full course), scored & saved

type Course = { id: number; title: string; category?: string; subject?: string }
type Lesson = { id: string; title: string; course_id: number; order_index: number }

const THEMES: [RegExp, { emoji: string; from: string; to: string }][] = [
  [/matrix|algebra|math/i, { emoji: '📐', from: '#7c3aed', to: '#a855f7' }],
  [/python/i, { emoji: '🐍', from: '#5b21d6', to: '#9a7bff' }],
  [/java/i, { emoji: '☕', from: '#ea580c', to: '#f59e0b' }],
  [/\bc\b|programming/i, { emoji: '💻', from: '#0284c7', to: '#22d3ee' }],
  [/^algorithm/i, { emoji: '🧭', from: '#b45309', to: '#fbbf24' }],
  [/database|sql/i, { emoji: '🗄️', from: '#0d9488', to: '#4FC3A1' }],
  [/data ?structure|dsa|algorithm/i, { emoji: '🧠', from: '#db2777', to: '#f472b6' }],
]
const themeFor = (t: string) => THEMES.find(([re]) => re.test(t))?.[1] || { emoji: '📘', from: '#6d28d9', to: '#8b5cf6' }

export default function QuestionBankPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  const [course, setCourse] = useState<Course | null>(null)
  const [exam, setExam] = useState<null | { courseId?: number; lessonId?: string; difficulty: string; count: number; title: string }>(null)
  const [diffPick, setDiffPick] = useState<{ mode: 'course' } | { mode: 'lesson'; lesson: Lesson } | null>(null)

  useEffect(() => {
    const load = async () => {
      const [{ data: cs }, { data: ls }, { data: qs }] = await Promise.all([
        supabase.from('courses').select('id, title, category, subject').order('title'),
        supabase.from('lessons').select('id, title, course_id, order_index').order('order_index'),
        supabase.from('quiz_questions_public').select('lesson_id'),
      ])
      const map: Record<string, number> = {}
      for (const q of qs || []) map[q.lesson_id] = (map[q.lesson_id] || 0) + 1
      setCourses(cs || [])
      setLessons(ls || [])
      setCounts(map)
      // the Quiz tab of a course leads straight to it
      const want = new URLSearchParams(window.location.search).get('course')
      if (want) setCourse((cs || []).find((c) => String(c.id) === want || c.title?.toLowerCase().includes(want.toLowerCase())) ?? null)
      setLoading(false)
    }
    load()
  }, [])

  // ---- exam running ----
  if (exam) {
    return (
      <GlassPage>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '24px 20px 40px' }}>
          <ExamQuiz {...exam} onExit={() => { setExam(null); setDiffPick(null) }} />
        </div>
      </GlassPage>
    )
  }

  // ---- difficulty picker ----
  if (course && diffPick) {
    const isCourse = diffPick.mode === 'course'
    const title = isCourse ? `${course.title} — Full Exam` : (diffPick as any).lesson.title
    return (
      <GlassPage>
        <div style={{ maxWidth: 640, margin: '0 auto', padding: '28px 20px' }}>
          <button onClick={() => setDiffPick(null)} style={{ fontSize: 15.5, background: 'none', border: 'none', color: 'var(--lg-ink)', fontWeight: 650, cursor: 'pointer', marginBottom: 16 }}><Tx>← Back</Tx></button>
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 16, padding: 24, textAlign: 'center' }}>
            <p style={{ fontSize: 15.5, opacity: 0.6, margin: '0 0 4px' }}><Tx>{isCourse ? 'Full-course exam' : 'Lesson quiz'}</Tx></p>
            <h2 style={{ fontSize: 19, fontWeight: 800, margin: '0 0 6px' }}>{title}</h2>
            <p style={{ fontSize: 16, opacity: 0.65, margin: '0 0 20px' }}>
              {isCourse ? '30 random questions from across the whole course.' : 'Random questions from this lesson.'} Choose your difficulty:
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { d: 'easy', c: '#4FC3A1' },
                { d: 'medium', c: '#d99b06' },
                { d: 'hard', c: '#e25c5c' },
                { d: 'all', c: 'var(--accent)' },
              ].map(({ d, c }) => (
                <button key={d} onClick={() => setExam({
                  courseId: isCourse ? course.id : undefined,
                  lessonId: isCourse ? undefined : (diffPick as any).lesson.id,
                  difficulty: d,
                  count: isCourse ? 30 : 12,
                  title,
                })}
                  style={{ fontSize: 16, fontWeight: 800, padding: '11px 22px', borderRadius: 10, border: 'none', background: c, color: 'white', cursor: 'pointer', textTransform: 'capitalize' }}>
                  {d === 'all' ? 'Mixed' : d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </GlassPage>
    )
  }

  // ---- lesson list for a chosen course ----
  if (course) {
    const t = themeFor(course.title)
    const courseLessons = lessons.filter((l) => String(l.course_id) === String(course.id) && counts[l.id])
    const total = courseLessons.reduce((s, l) => s + (counts[l.id] || 0), 0)
    return (
      <GlassPage>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '28px 20px' }}>
          <button onClick={() => setCourse(null)} style={{ fontSize: 15.5, background: 'none', border: 'none', color: 'var(--lg-ink)', fontWeight: 650, cursor: 'pointer', marginBottom: 16 }}><Tx>← All courses</Tx></button>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>{t.emoji} <Name>{course.title}</Name></h1>
          <p style={{ fontSize: 16, opacity: 0.6, margin: '0 0 20px' }}><Tl en={`${total} questions`} bn={`${total}টা প্রশ্ন`} /></p>

          <button onClick={() => setDiffPick({ mode: 'course' })}
            style={{ position: 'relative', overflow: 'hidden', width: '100%', textAlign: 'left', border: 'none', borderRadius: 16, padding: '18px 20px', marginBottom: 20, cursor: 'pointer', color: 'white', background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}>
            <span className="shine-overlay" aria-hidden="true" />
            <p style={{ fontSize: 16, fontWeight: 800, margin: '0 0 3px' }}><Tx>🎯 Take the Full Course Exam</Tx></p>
            <p style={{ fontSize: 15.5, opacity: 0.9, margin: 0 }}><Tx>30 random questions from every lesson · timed · graded · saved</Tx></p>
          </button>

          <p style={{ fontSize: 15.5, fontWeight: 800, opacity: 0.6, margin: '0 0 10px' }}><Tx>Or practice one lesson</Tx></p>
          <div style={{ display: 'grid', gap: 8 }}>
            {courseLessons.map((l) => (
              <button key={l.id} onClick={() => setDiffPick({ mode: 'lesson', lesson: l })}
                style={{ position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, textAlign: 'left', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 12, padding: '13px 16px', cursor: 'pointer', color: 'var(--foreground)' }}>
                <span className="shine-overlay" aria-hidden="true" />
                <span style={{ fontSize: 17, fontWeight: 700 }}><Name>{l.title}</Name></span>
                <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--lg-ink)', whiteSpace: 'nowrap' }}><Tl en={`${counts[l.id]} questions`} bn={`${counts[l.id]}টা প্রশ্ন`} /></span>
              </button>
            ))}
          </div>
          <Footer />
        </div>
      </GlassPage>
    )
  }

  // ---- course selection blocks ----
  return (
    <GlassPage>
      <div className={ui.wrap}>
        <h1 className={ui.title}><Tx>Question bank</Tx></h1>
        <p className={ui.lead}><Tx>Pick a course, then practice a single lesson or take the full-course exam.</Tx></p>

        {loading && <p style={{ fontSize: 16, opacity: 0.6 }}><Tx>Loading…</Tx></p>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: 14 }}>
          {courses.map((c) => {
            const t = themeFor(c.title)
            const n = lessons.filter((l) => String(l.course_id) === String(c.id) && counts[l.id]).reduce((s, l) => s + counts[l.id], 0)
            if (n === 0) return null
            return (
              <button key={c.id} onClick={() => setCourse(c)}
                data-glass className={ui.glass} style={{ display: 'flex', alignItems: 'flex-start', textAlign: 'left', cursor: 'pointer', color: 'var(--foreground)' }}>
                <div style={{ padding: '18px 18px 16px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `linear-gradient(135deg, ${t.from}, ${t.to})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 12 }}>{t.emoji}</div>
                  <p style={{ fontSize: 17, fontWeight: 700, margin: '0 0 4px', lineHeight: 1.3 }}><Name>{c.title}</Name></p>
                  <p style={{ fontSize: 14, color: 'var(--foreground-muted)', margin: 0 }}><Tl en={`${n} questions`} bn={`${n}টা প্রশ্ন`} /></p>
                </div>
              </button>
            )
          })}
        </div>
        <Footer />
      </div>
    </GlassPage>
  )
}
