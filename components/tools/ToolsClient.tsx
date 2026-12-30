'use client'

import { useEffect, useMemo, useRef, useState, type JSX } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import Footer from '@/components/Footer'
import ui from '@/components/ui/Glass.module.css'
import { LiquidLayer, LiquidTabs } from '@/components/ui/Liquid'
import { GROUPS, TOOLS, findTool, type Group, type Tool } from './registry'
import ToolGlyph, { QueueArt, RingArt, SortArt, StackArt } from './ToolGlyph'
import styles from './Tools.module.css'

const ART: Record<string, (() => JSX.Element) | undefined> = { stack: StackArt, queue: QueueArt, 'circular-queue': RingArt, sorting: SortArt }
const href = (t: Tool) => `/tools?tool=${t.slug}`

function Workspace({ tool }: { tool: Tool }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }) }, [tool.slug])
  const more = TOOLS.filter((t) => t.group === tool.group && t !== tool)
  const { C } = tool
  return (
    <div className={`${ui.wrap} ${styles.wide}`}>
      <Link href="/tools" className={styles.back}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4l-6 6 6 6" /></svg>All tools
      </Link>
      <h1 ref={heading} tabIndex={-1} className={`${ui.title} ${styles.toolTitle}`}>{tool.title}</h1>
      <p className={ui.lead}>{tool.line}</p>
      <C key={tool.slug} />
      {more.length > 0 && (
        <nav className={styles.more} aria-label={`More in ${tool.group}`}>
          <h2>More in {tool.group.toLowerCase()}</h2>
          <div>{more.map((t) => <Link key={t.slug} href={href(t)} className={ui.pill}>{t.title}</Link>)}</div>
        </nav>
      )}
      <Footer />
    </div>
  )
}

export default function ToolsClient() {
  const tool = findTool(useSearchParams().get('tool'))
  const [group, setGroup] = useState<'All' | Group>('All')
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TOOLS.filter((t) => (group === 'All' || t.group === group) && (!q || `${t.title} ${t.line} ${t.group} ${t.was?.join(' ')}`.toLowerCase().includes(q)))
  }, [group, query])

  if (tool) return <Workspace tool={tool} />

  return (
    <div className={ui.wrap}>
      <h1 className={ui.title}>Tools you can take apart</h1>
      <p className={ui.lead}>Press the buttons, break the rules and see which line of code notices. No account needed.</p>

      <div className={styles.filters}>
        <label className={styles.search}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="M13.2 13.2L17 17" /></svg>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tools" aria-label="Search tools" />
        </label>
        <div className={styles.groups}>
          <LiquidTabs label="Subject" active={['All', ...GROUPS].indexOf(group)}>
            {(['All', ...GROUPS] as const).map((g) => <button key={g} type="button" data-tab aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}
          </LiquidTabs>
        </div>
      </div>

      {GROUPS.map((g) => {
        const list = shown.filter((t) => t.group === g)
        if (!list.length) return null
        return (
          <section key={g} className={styles.section}>
            <h2>{g}</h2>
            <div className={styles.grid}>
              {list.map((t) => {
                const Art = ART[t.slug]
                return (
                  <Link key={t.slug} href={href(t)} data-glass className={`${ui.glass} ${ui.tilt} ${Art ? ui.liquid : ''} ${styles.card} ${Art ? styles.big : ''}`} data-tall={t.slug === 'circular-queue' || t.slug === 'sorting' || undefined}>
                    {Art && <LiquidLayer kind="card" />}
                    {Art ? <span className={styles.art}><Art /></span> : <ToolGlyph slug={t.slug} />}
                    <span className={styles.text}><strong>{t.title}</strong><span>{t.line}</span></span>
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}

      {shown.length === 0 && (
        <p className={styles.none}>No tool matches “{query}”. <button type="button" onClick={() => { setQuery(''); setGroup('All') }}>Show all tools</button></p>
      )}
      <Footer />
    </div>
  )
}
