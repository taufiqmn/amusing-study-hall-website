'use client'

import GlassPage from '@/components/ui/GlassPage'
import { LiquidLayer } from '@/components/ui/Liquid'
import styles from './auth.module.css'

// Shared split-screen shell for /login and /signup:
// left = aurora brand panel (hidden on mobile), right = form card.

export default function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <GlassPage calm={0.1}><div className={styles.screen}>
      <div className={styles.brandPanel}>
        <div>
          <h2 className={styles.brandTitle}>
            Study like it&apos;s a <em className={styles.gold}>game</em>,<br />
            learn like a <em className={styles.cyan}>pro</em>.
          </h2>
          <ul className={styles.brandList}>
            <li>C, Java and Python lessons where the code moves</li>
            <li>Quizzes at three levels that find your weak topics</li>
            <li>A 3D stack, a queue and more tools to play with</li>
            <li>Streaks, badges and your own progress page</li>
          </ul>
        </div>
        <p className={styles.brandFoot}>Free forever. Made by a student, for students.</p>
      </div>

      <div className={styles.formSide}>
        <div className={styles.formCard}>
          <LiquidLayer kind="card" />
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.sub}>{sub}</p>
          {children}
        </div>
      </div>
    </div></GlassPage>
  )
}
