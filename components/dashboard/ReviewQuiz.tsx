'use client'

import Tx from '@/components/ui/Tx'
import Rich from '@/components/ui/Rich'
import { both, useLang } from '@/lib/lang'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

// Weak-topic review quiz: questions come from get_review_questions()
// (answer-free), checking happens server-side via check_quiz_answer().

type Q = { id: string; lesson_id: string; topic_tag: string; difficulty: string; question: string; options: string[] }

export default function ReviewQuiz({ tags, onClose }: { tags: string[]; onClose: () => void }) {
  const lang = useLang()
  const [questions, setQuestions] = useState<Q[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<any>(null)
  const [checking, setChecking] = useState(false)
  const [results, setResults] = useState<{ topic: string; correct: boolean }[]>([])
  const [stage, setStage] = useState<'loading' | 'taking' | 'done' | 'empty'>('loading')

  useState(() => {
    supabase.rpc('get_review_questions', { tags, n: 8 }).then(({ data }) => {
      const qs = (data || []) as Q[]
      if (qs.length === 0) setStage('empty')
      else { setQuestions(qs); setStage('taking') }
    })
  })

  const choose = async (i: number) => {
    if (picked !== null || checking || !questions) return
    setChecking(true)
    setPicked(i)
    const q = questions[idx]
    const { data } = await supabase.rpc('check_quiz_answer', { q_id: q.id, answer: i })
    setChecking(false)
    if (!data || data.error) { setPicked(null); return }
    setFeedback(data)
    setResults((r) => [...r, { topic: q.topic_tag, correct: !!data.correct }])
  }

  const next = () => {
    if (!questions) return
    if (idx < questions.length - 1) { setIdx(idx + 1); setPicked(null); setFeedback(null) }
    else setStage('done')
  }

  const box: React.CSSProperties = { background: 'var(--read)', border: '1px solid var(--card-border)', borderRadius: 28, padding: 24, marginTop: 14, boxShadow: 'var(--glass-rim)' }

  if (stage === 'loading') return <div style={box}><p style={{ fontSize: 16, opacity: 0.6, margin: 0 }}><Tx>Building your review paper…</Tx></p></div>
  if (stage === 'empty') return <div style={box}><p style={{ fontSize: 16, margin: 0 }}><Tx>No questions found for these topics yet.</Tx>{' '}<button onClick={onClose} style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}><Tx>Close</Tx></button></p></div>

  if (stage === 'done') {
    const score = results.filter((r) => r.correct).length
    const byTopic: Record<string, { ok: number; total: number }> = {}
    results.forEach((r) => {
      byTopic[r.topic] = byTopic[r.topic] || { ok: 0, total: 0 }
      byTopic[r.topic].total++
      if (r.correct) byTopic[r.topic].ok++
    })
    return (
      <div style={box}>
        <p style={{ fontSize: 16, fontWeight: 800, margin: '0 0 4px' }}><Tx>Review complete</Tx></p>
        <p style={{ fontSize: 26, fontWeight: 800, color: 'var(--accent)', margin: '0 0 12px' }}>{score}/{results.length}</p>
        {Object.entries(byTopic).map(([t, v]) => (
          <p key={t} style={{ fontSize: 16, margin: '0 0 6px' }}>
            <b>{t}</b>: {v.ok}/{v.total} {v.ok === v.total ? 'Fixed!' : 'Try this one again.'}
          </p>
        ))}
        <button onClick={onClose} style={{ marginTop: 10, fontSize: 16, fontWeight: 800, padding: '13px 22px', borderRadius: 99, border: 'none', background: 'var(--accent)', color: 'white', cursor: 'pointer' }}><Tx>Done</Tx></button>
      </div>
    )
  }

  const q = questions![idx]
  return (
    <div style={box}>
      <p style={{ fontSize: 14.5, margin: '0 0 6px' }}>Review {idx + 1}/{questions!.length}, {q.topic_tag}, {q.difficulty}</p>
      <p style={{ fontSize: 19, fontWeight: 700, margin: '0 0 12px' }}><Rich>{both(q.question, lang)}</Rich></p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {q.options.map((o, i) => {
          let border = 'var(--card-border)', bg = 'transparent'
          if (feedback) {
            if (i === feedback.correct_index) { border = '#4FC3A1'; bg = 'rgba(79,195,161,0.14)' }
            else if (i === picked) { border = '#e25c5c'; bg = 'rgba(226,92,92,0.12)' }
          }
          return (
            <button key={i} onClick={() => choose(i)} disabled={picked !== null}
              style={{ textAlign: 'left', fontSize: 16, padding: '14px 18px', borderRadius: 16, border: `1.5px solid ${border}`, background: bg, color: 'var(--foreground)', cursor: picked === null ? 'pointer' : 'default' }}>
              <Rich>{both(o, lang)}</Rich>
            </button>
          )
        })}
      </div>
      {feedback && (
        <>
          <p style={{ fontSize: 16, margin: '12px 0 12px', opacity: 0.85 }}>
            <b><Tx>{feedback.correct ? 'Correct. ' : 'Not quite. '}</Tx></b><Rich>{both(feedback.explanation ?? '', lang)}</Rich>
          </p>
          <button onClick={next} style={{ fontSize: 16, fontWeight: 800, padding: '13px 22px', borderRadius: 99, border: 'none', background: 'var(--accent)', color: 'white', cursor: 'pointer' }}>
            {idx < questions!.length - 1 ? 'Next question' : 'See breakdown'}
          </button>
        </>
      )}
    </div>
  )
}
