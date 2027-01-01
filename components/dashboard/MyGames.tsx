'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import ui from '@/components/ui/Glass.module.css'
import { useT } from '@/lib/lang'
import { useSteps } from '@/lib/progress'
import { supabase } from '@/lib/supabase'
import { JOURNEYS, journeyHref } from '@/components/journey/tracks'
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
  const trips = Object.values(JOURNEYS).map((j) => { const has = (s: string, x: string) => !!steps[`${j.id}/${s}-${x}`]; return { j, lit: j.stops.reduce((n, s) => n + s.steps.filter((x) => has(s.id, x.id)).length, 0), here: j.stops.find((s) => s.steps.some((x) => !has(s.id, x.id))) ?? j.stops[0] } })
  const names = Object.values(TRY).flatMap((x) => x ?? []), done = names.map((k) => steps[`tools/${k}`]?.score).filter((x): x is number => x !== undefined)
  return (
    <div className={`${styles.three} ${styles.two}`} style={{ marginTop: 14 }}>
      {trips.map(({ j, lit, here }) => <section key={j.id} className={`${ui.glass} ${styles.card}`}><h2>{t({ en: `${j.name} journey`, bn: `${j.name} যাত্রা` })}</h2><p>{lit ? t({ en: '{n} of {m} stars. Next: {x}.', bn: '{m}টার মধ্যে {n}টা তারা। এরপর: {x}।' }, { n: lit, m: j.count, x: t(here.title) }) : t({ en: `Learn ${j.name} in small steps, right here.`, bn: `ছোট ছোট ধাপে এখানেই ${j.name} শেখো।` })}</p><div className={styles.bar} role="img" aria-label={`${lit} / ${j.count}`}><i style={{ width: `${(lit / j.count) * 100}%` }} /></div><Link href={journeyHref(j.id, here.id)} className={styles.button}>{t(lit ? { en: 'Go on', bn: 'এগিয়ে যাও' } : { en: 'Start', bn: 'শুরু' })}</Link></section>)}
      <section className={`${ui.glass} ${styles.card}`}><h2>{t({ en: 'Practice record', bn: 'অনুশীলনের রেকর্ড' })}</h2><p className={styles.record}><b>{t('{n}', { n: best })}</b> {t({ en: 'points', bn: 'পয়েন্ট' })}</p><Link href="/practice" className={styles.button}>{t(best ? { en: 'Beat it', bn: 'ভাঙো' } : { en: 'Play', bn: 'খেলো' })}</Link></section>
      <section className={`${ui.glass} ${styles.card}`}><h2>{t({ en: 'Tools by hand', bn: 'নিজে করা টুল' })}</h2><p>{done.length ? t({ en: '{n} of {m} finished alone, {p}% on average.', bn: '{m}টার মধ্যে {n}টা নিজে শেষ, গড়ে {p}%।' }, { n: done.length, m: names.length, p: Math.round(done.reduce((a, c) => a + c, 0) / done.length) }) : t({ en: 'Sort, search and build trees with your own mouse.', bn: 'মাউস দিয়ে নিজে সাজাও, খোঁজো আর গাছ বানাও।' })}</p><Link href="/tools" className={styles.button}>{t({ en: 'Open the tools', bn: 'টুলস খোলো' })}</Link></section>
    </div>
  )
}
