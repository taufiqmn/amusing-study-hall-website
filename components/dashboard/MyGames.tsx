'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import ui from '@/components/ui/Glass.module.css'
import { useT } from '@/lib/lang'
import { useSteps } from '@/lib/progress'
import { supabase } from '@/lib/supabase'
import { PYTHON, STEP_COUNT } from '@/components/journey/python'
import { TRY } from '@/components/tools/registry'
import styles from './dashboard.module.css'

/** the journey, the practice record and the tools somebody has finished alone */
export default function MyGames() {
  const t = useT(), steps = useSteps()
  const [best, setBest] = useState(0)
  useEffect(() => {
    const load = async () => {
      let n = 0
      try { n = Number(localStorage.getItem('ash-practice-best')) || 0 } catch {}
      setBest(n)
      const { data } = await supabase.rpc('my_practice')
      if (data?.best) setBest(Math.max(n, data.best))
    }
    void load()
  }, [])
  const lit = PYTHON.reduce((n, s) => n + s.steps.filter((x) => steps[`python/${s.id}-${x.id}`]).length, 0)
  const here = PYTHON.find((s) => s.steps.some((x) => !steps[`python/${s.id}-${x.id}`])) ?? PYTHON[0]
  const names = Object.values(TRY).flatMap((x) => x ?? []), done = names.map((k) => steps[`tools/${k}`]?.score).filter((x): x is number => x !== undefined)
  return (
    <div className={styles.three} style={{ marginTop: 14 }}>
      <section className={`${ui.glass} ${styles.card}`}><h2>{t({ en: 'Python journey', bn: 'Python যাত্রা' })}</h2><p>{lit ? t({ en: '{n} of {m} stars. Next: {x}.', bn: '{m}টার মধ্যে {n}টা তারা। এরপর: {x}।' }, { n: lit, m: STEP_COUNT, x: t(here.title) }) : t({ en: 'Learn Python in small steps, right here.', bn: 'ছোট ছোট ধাপে এখানেই Python শেখো।' })}</p><div className={styles.bar} role="img" aria-label={`${lit} / ${STEP_COUNT}`}><i style={{ width: `${(lit / STEP_COUNT) * 100}%` }} /></div><Link href={`/journey?stop=${here.id}`} className={styles.button}>{t(lit ? { en: 'Go on', bn: 'এগিয়ে যাও' } : { en: 'Start', bn: 'শুরু' })}</Link></section>
      <section className={`${ui.glass} ${styles.card}`}><h2>{t({ en: 'Practice record', bn: 'অনুশীলনের রেকর্ড' })}</h2><p className={styles.record}><b>{t('{n}', { n: best })}</b> {t({ en: 'points', bn: 'পয়েন্ট' })}</p><Link href="/practice" className={styles.button}>{t(best ? { en: 'Beat it', bn: 'ভাঙো' } : { en: 'Play', bn: 'খেলো' })}</Link></section>
      <section className={`${ui.glass} ${styles.card}`}><h2>{t({ en: 'Tools by hand', bn: 'নিজে করা টুল' })}</h2><p>{done.length ? t({ en: '{n} of {m} finished alone, {p}% on average.', bn: '{m}টার মধ্যে {n}টা নিজে শেষ, গড়ে {p}%।' }, { n: done.length, m: names.length, p: Math.round(done.reduce((a, c) => a + c, 0) / done.length) }) : t({ en: 'Sort, search and build trees with your own mouse.', bn: 'মাউস দিয়ে নিজে সাজাও, খোঁজো আর গাছ বানাও।' })}</p><Link href="/tools" className={styles.button}>{t({ en: 'Open the tools', bn: 'টুলস খোলো' })}</Link></section>
    </div>
  )
}
