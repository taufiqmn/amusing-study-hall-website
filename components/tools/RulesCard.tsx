'use client'

import { useT } from '@/lib/lang'
import { RULES } from './rules'
import styles from './Tools.module.css'

/** the rules of a tool; in "Try it yourself" they are folded, because the game has its own guide */
export default function RulesCard({ slug, folded }: { slug: string; folded: boolean }) {
  const t = useT(), r = RULES[slug]
  if (!r) return null
  return (
    <details key={`${folded}`} className={styles.rules} open={!folded}>
      <summary>{t({ en: 'The rules', bn: 'নিয়মগুলো' })}</summary>
      <div>
        <p className={styles.aim}><strong>{t({ en: 'Your goal', bn: 'লক্ষ্য' })}</strong> {t(r.goal)}</p>
        <ol>{r.rules.map((x, i) => <li key={i}>{t(x)}</li>)}</ol>
        <p className={styles.look}><strong>{t({ en: 'What to look at', bn: 'কী খেয়াল করবে' })}</strong> {t(r.see)}</p>
      </div>
    </details>)
}
