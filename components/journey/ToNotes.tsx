'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useT } from '@/lib/lang'

/** /journey/notes?lesson=3 finds the Python course (or C, with lang=c) in the database and opens that lesson's notes */
export default function ToNotes() {
  const router = useRouter(), q = useSearchParams(), n = q.get('lesson'), c1 = q.get('lang') === 'c', t = useT()
  useEffect(() => {
    const go = async () => {
      const { data: c } = await supabase.from('courses').select('id').ilike('title', c1 ? 'C Programming%' : '%python%').order('id').limit(1).maybeSingle()
      if (!c) { router.replace('/courses'); return }
      const { data: l } = n ? await supabase.from('lessons').select('id').eq('course_id', c.id).ilike('title', n).limit(1).maybeSingle() : { data: null }
      router.replace(l ? `/lessons/${l.id}` : `/courses/${c.id}`)
    }
    void go()
  }, [n, c1, router])
  return <p style={{ textAlign: 'center', padding: '90px 20px', fontSize: 18 }} role="status">{t({ en: 'Opening the notes…', bn: 'নোট খোলা হচ্ছে…' })}</p>
}
