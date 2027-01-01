'use client'

import Link from 'next/link'
import { LiquidTabs } from '@/components/ui/Liquid'
import { useT } from '@/lib/lang'
import { journeyHref, type JourneyId } from './tracks'
import styles from './Journey.module.css'

/** Road map, Notes, Quiz, Practice: the four ways through a course that has a journey */
export default function CourseTabs({ here, course, lang = 'python', plain = false }: { lang?: JourneyId; here: 'journey' | 'notes'; course?: string | number; /** a course without a journey yet */ plain?: boolean }) {
  const t = useT()
  const all = [
    { id: 'journey', href: journeyHref(lang), label: { en: 'Road map', bn: 'রোড ম্যাপ' } },
    { id: 'notes', href: course ? `/courses/${course}` : `/journey/notes?lang=${lang}`, label: { en: 'Notes', bn: 'নোট' } },
    { id: 'quiz', href: `/question-bank?course=${course ?? (lang === 'c' ? 'c programming' : lang)}`, label: { en: 'Quiz', bn: 'কুইজ' } },
    ...(lang === 'python' ? [{ id: 'practice', href: '/practice', label: { en: 'Practice', bn: 'অনুশীলন' } }] : []),
  ]
  const tabs = plain ? all.filter((x) => x.id === 'notes' || x.id === 'quiz') : all
  return (
    <div className={styles.tabs}>
      <LiquidTabs as="nav" label={t({ en: 'This course', bn: 'এই কোর্স' })} active={tabs.findIndex((x) => x.id === here)}>
        {tabs.map((x) => <Link key={x.id} href={x.href} data-tab draggable={false} aria-current={x.id === here ? 'page' : undefined}>{t(x.label)}</Link>)}
      </LiquidTabs>
    </div>
  )
}
