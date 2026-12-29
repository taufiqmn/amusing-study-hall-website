import type { Metadata } from 'next'
import { createServerSupabase } from '@/lib/supabase-server'
import GlassPage from '@/components/ui/GlassPage'
import CoursesListClient from '@/components/CoursesListClient'

// Same as the home page: new courses and lessons show up within 5 minutes, no redeploy needed.
export const revalidate = 300

export const metadata: Metadata = { title: 'All courses | Amusing Study Hall' }

export default async function AllCoursesPage() {
  const supabase = createServerSupabase()
  const [{ data: courses }, { data: lessons }] = await Promise.all([
    supabase.from('courses').select('*'),
    supabase.from('lessons').select('course_id'),
  ])
  const counts: Record<string, number> = {}
  for (const l of lessons || []) counts[l.course_id] = (counts[l.course_id] || 0) + 1

  return (
    <GlassPage>
      <CoursesListClient courses={courses || []} counts={counts} />
    </GlassPage>
  )
}
