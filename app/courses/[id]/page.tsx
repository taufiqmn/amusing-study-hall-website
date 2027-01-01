'use client'

import Name from '@/components/ui/Name'
import { Tl } from '@/components/ui/Tl'
import CourseTabs from '@/components/journey/CourseTabs'
import Tx from '@/components/ui/Tx'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import GlassPage from '@/components/ui/GlassPage'
import CourseRoadmapPath from '@/components/CourseRoadmapPath'
import CourseEmblem, { emblemFor } from '@/components/three/CourseEmblem'
import { LiquidLayer } from '@/components/ui/Liquid'
import styles from './course.module.css'

export default function CoursePage() {
  const params = useParams()
  const courseId = params.id as string

  const [course, setCourse] = useState<any>(null)
  const [lessons, setLessons] = useState<any[]>([])
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: courseData } = await supabase.from('courses').select('*').eq('id', courseId).single()
      setCourse(courseData)

      const { data: lessonData } = await supabase
        .from('lessons')
        .select('id, title, explanation, order_index')
        .eq('course_id', courseId)
        .order('order_index', { ascending: true })
      setLessons(lessonData || [])

      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: progressData } = await supabase
          .from('progress')
          .select('lesson_id')
          .eq('user_id', user.id)
          .eq('course_id', courseId)
          .eq('status', 'completed')
        setCompletedLessonIds((progressData || []).map((p) => p.lesson_id))
      }
      setLoading(false)
    }
    load()
  }, [courseId])

  const totalLessons = lessons.length
  const progressPct = totalLessons > 0 ? Math.round((completedLessonIds.length / totalLessons) * 100) : 0

  const track = /python/i.test(course?.title ?? '') ? 'python' : /^c programming/i.test(course?.title ?? '') ? 'c' : null
  const next = lessons.find((l) => !completedLessonIds.includes(l.id))

  return (
    <GlassPage>
      <div className={styles.wrap}>
        {loading ? (
          <div className={styles.head} aria-busy="true"><p className={styles.wait}><Tx>Opening the course…</Tx></p></div>
        ) : !course ? (
          <div className={styles.empty}><h1><Tx>This course was not found</Tx></h1><p><Tx>It may have moved. All courses are on one page.</Tx></p><Link href="/courses" className={styles.start}><Tx>See all courses</Tx></Link></div>
        ) : (
          <>
            {track ? <CourseTabs here="notes" course={courseId} lang={track} /> : totalLessons > 0 && <CourseTabs here="notes" course={courseId} plain />}
            <div className={styles.head}>
              <LiquidLayer kind="card" />
              <div className={styles.words}>
                <h1><Name>{course.title}</Name></h1>
                <p>{totalLessons ? <Tl en={`${totalLessons} lessons with animations, quizzes and practice. Go in order, or jump to what you need.`} bn={`${totalLessons}টা লেসন, সাথে অ্যানিমেশন, কুইজ আর অনুশীলন। একটার পর একটা যাও, বা যেটা লাগে সেটায় যাও।`} /> : <Tx>Lessons for this course are being written.</Tx>}</p>
                {totalLessons > 0 && (
                  <>
                    <div className={styles.bar} role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress"><i style={{ width: `${Math.max(progressPct, 3)}%` }} /></div>
                    <div className={styles.row}>
                      <Link href={`/lessons/${(next ?? lessons[0]).id}`} className={styles.start}><Tx>{!next ? 'Read again' : completedLessonIds.length ? 'Continue' : 'Start lesson 1'}</Tx></Link>
                      <span><Tl en={`${completedLessonIds.length} of ${totalLessons} finished`} bn={`${totalLessons}টার মধ্যে ${completedLessonIds.length}টা শেষ`} /></span>
                    </div>
                  </>
                )}
              </div>
              <CourseEmblem kind={emblemFor(course.title)} className={styles.emblem} />
            </div>
            {totalLessons > 0 ? <CourseRoadmapPath lessons={lessons} completedIds={completedLessonIds} />
              : <div className={styles.empty}><p><Tx>Until then, try the tools: they work without any lesson.</Tx></p><Link href="/tools" className={styles.start}><Tx>Open the tools</Tx></Link></div>}
          </>
        )}
      </div>
    </GlassPage>
  )
}
