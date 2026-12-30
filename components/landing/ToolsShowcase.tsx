import Link from 'next/link'
import ToolGlyph from '@/components/tools/ToolGlyph'
import { TOOLS } from '@/components/tools/registry'
import ui from '@/components/ui/Glass.module.css'
import styles from './Showcase.module.css'

// The coding tools on the home page. The list comes from the tools registry,
// so a new tool shows up here by itself.

const list = TOOLS.filter((t) => t.group === 'Data structures' || t.group === 'Algorithms').slice(0, 9)

export default function ToolsShowcase() {
  return (
    <section className={styles.wrap}>
      <h2>Tools you can take apart</h2>
      <p>Press the buttons, break the rules and watch the code answer.</p>
      <div className={styles.grid}>
        {list.map((t) => (
          <Link key={t.slug} href={`/tools?tool=${t.slug}`} data-glass className={`${ui.glass} ${ui.tilt} ${styles.card}`}>
            <ToolGlyph slug={t.slug} />
            <span><strong>{t.title}</strong><span>{t.line}</span></span>
          </Link>
        ))}
      </div>
      <Link href="/tools" className={styles.all}>See all {TOOLS.length} tools</Link>
    </section>
  )
}
