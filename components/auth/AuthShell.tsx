'use client'

import Tx from '@/components/ui/Tx'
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
            <Tx>Study like</Tx> <Tx>it&apos;s a</Tx> <em className={styles.gold}><Tx>game</Tx></em>,<br />
            <Tx>learn like a</Tx>{' '}<em className={styles.cyan}><Tx>pro</Tx></em>.
          </h2>
          <ul className={styles.brandList}>
            <li><Tx>C, Java and Python lessons where the code moves</Tx></li>
            <li><Tx>Quizzes at three levels that find your weak topics</Tx></li>
            <li><Tx>A 3D stack, a queue and more tools to play with</Tx></li>
            <li><Tx>Streaks, badges and your own progress page</Tx></li>
          </ul>
        </div>
        <p className={styles.brandFoot}><Tx>Free forever. Made by a student, for students.</Tx></p>
      </div>

      <div className={styles.formSide}>
        <div className={styles.formCard}>
          <LiquidLayer kind="card" />
          <h1 className={styles.title}><Tx>{title}</Tx></h1>
          <p className={styles.sub}><Tx>{sub}</Tx></p>
          {children}
        </div>
      </div>
    </div></GlassPage>
  )
}
