import Link from 'next/link'
import Tx from '@/components/ui/Tx'
import { display } from '@/lib/fonts'
import styles from './Banner.module.css'

const STARS: [number, number][] = [[24, 150], [92, 96], [168, 128], [236, 62], [318, 98], [392, 34]]
/** the door to /journey on the home page */
export default function JourneyBanner() {
  return (
    <section className={styles.wrap}>
      <div className={styles.night}>
        <div>
          <h2 className={display.className}><Tx>Learn Python or C like a game</Tx></h2>
          <p><Tx>Read a little, write a line, get it checked at once. Small steps from your first line to your own game, in Bangla or English.</Tx></p>
          <div><Link href="/journey" className={styles.go}><Tx>Start with Python</Tx></Link><Link href="/journey?lang=c" className={styles.also}><Tx>Start with C</Tx></Link><Link href="/practice" className={styles.also}><Tx>Play the practice game</Tx></Link></div>
        </div>
        <svg viewBox="0 0 420 190" aria-hidden="true">
          <path d={`M${STARS.map((p) => p.join(' ')).join('L')}`} pathLength="1" />
          {STARS.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} style={{ animationDelay: `${0.3 + i * 0.35}s` }}><path d="M0-19C1.900-6.200 6.200-1.900 19 0 6.200 1.900 1.900 6.200 0 19-1.900 6.200-6.200 1.900-19 0-6.200-1.900-1.900-6.200 0-19z" /></g>)}
        </svg>
      </div>
    </section>
  )
}
