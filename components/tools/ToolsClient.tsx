'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import Footer from '@/components/Footer'
import ui from '@/components/ui/Glass.module.css'
import { LiquidLayer, LiquidTabs } from '@/components/ui/Liquid'
import { useLang, useT } from '@/lib/lang'
import { useSteps } from '@/lib/progress'
import { GROUPS, TOOLS, TRY, findTool, type Group, type Tool } from './registry'
import { onSounds, setSounds, sfx, soundsOn } from '@/lib/sfx'
import RulesCard from './RulesCard'
import Tour, { isNew } from './tour/Tour'
import { ART } from './ToolArt'
import styles from './Tools.module.css'

const Challenge = dynamic(() => import('./TryIt'), { ssr: false, loading: () => <p style={{ padding: '60px 0', textAlign: 'center' }}>…</p> })
// how the loose part of a picture moves when the card is touched
const MOVE: Record<string, object> = { stack: { '--lift': '54px' }, array: { '--lift': '46px' }, hanoi: { '--lift': '38px' }, queue: { '--slide': 'translate(-46px, 23px)' }, 'circular-queue': { '--slide': 'translate(-46px, 23px)' } }
const href = (t: Tool) => `/tools?tool=${t.slug}`

function Workspace({ tool, first }: { tool: Tool; first: boolean }) {
  const t = useT(), bn = useLang() === 'bn'
  const heading = useRef<HTMLHeadingElement>(null)
  const can = TRY[tool.slug]
  const [mine, setMine] = useState(first && !!can)
  useEffect(() => { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }) }, [tool.slug])
  const [tour, setTour] = useState(() => isNew(tool.slug))
  const sounds = useSyncExternalStore(onSounds, soundsOn, () => true)
  const more = TOOLS.filter((x) => x.group === tool.group && x !== tool)
  const { C } = tool
  return (
    // every ordinary button makes a small click; the boards and the picture guide have their own sounds
    <div className={`${ui.wrap} ${styles.wide}`} onClickCapture={(e: MouseEvent) => { const x = e.target as Element; if (x.closest('button, summary') && !x.closest('[data-own-sound], [data-live]')) sfx('tap') }}>
      <Link href="/tools" className={styles.back}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4l-6 6 6 6" /></svg>{t('All tools')}
      </Link>
      <h1 ref={heading} tabIndex={-1} className={`${ui.title} ${styles.toolTitle}`}>{tool.title}</h1>
      <p className={ui.lead}>{bn ? tool.bn : tool.line}</p>
      <div className={styles.mode}>
        {can && <LiquidTabs label={t('What do you want to do?')} active={mine ? 1 : 0}>
        <button type="button" data-tab aria-pressed={!mine} onClick={() => setMine(false)}>{t('Watch and learn')}</button>
        <button type="button" data-tab aria-pressed={mine} onClick={() => setMine(true)}>{t('Try it yourself')}</button>
        </LiquidTabs>}
        <span>
          {!tour && <button type="button" className={ui.pill} onClick={() => setTour(true)}>{t({ en: 'Rules in pictures', bn: 'ছবিতে নিয়ম' })}</button>}
          <button type="button" className={ui.pill} data-own-sound aria-pressed={sounds} onClick={() => setSounds(!sounds)}>{t(sounds ? { en: 'Sounds on', bn: 'শব্দ চালু' } : { en: 'Sounds off', bn: 'শব্দ বন্ধ' })}</button>
        </span>
      </div>
      {tour ? <Tour slug={tool.slug} onDone={() => setTour(false)} /> : <>
        <RulesCard slug={tool.slug} folded={mine} />
        {mine ? <Challenge slug={tool.slug} /> : <C key={tool.slug} />}
      </>}
      {more.length > 0 && (
        <nav className={styles.more} aria-label={t('More tools')}>
          <h2>{t('More tools')}</h2>
          <div>{more.map((x) => <Link key={x.slug} href={href(x)} className={ui.pill}>{x.title}</Link>)}</div>
        </nav>
      )}
      <Footer />
    </div>
  )
}

export default function ToolsClient() {
  const t = useT(), bn = useLang() === 'bn', steps = useSteps()
  const params = useSearchParams(), tool = findTool(params.get('tool'))
  const [group, setGroup] = useState<'All' | Group>('All')
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TOOLS.filter((x) => (group === 'All' || x.group === group) && (!q || `${x.title} ${x.line} ${x.bn} ${x.group} ${x.was?.join(' ')}`.toLowerCase().includes(q)))
  }, [group, query])

  if (tool) return <Workspace key={tool.slug} tool={tool} first={params.has('try')} />
  /** best result over the sorts or whatever belongs to this tool */
  const best = (slug: string) => { const all = TRY[slug] ?? [], s = all.map((k) => steps[`tools/${k}`]?.score).filter((x) => x !== undefined); return s.length ? Math.round(s.reduce((a, c) => a + c, 0) / all.length) : null }

  return (
    <div className={ui.wrap}>
      <h1 className={ui.title}>{t('Tools you can take apart')}</h1>
      <p className={ui.lead}>{t('Watch how it works, then do it yourself with your mouse and see your score. No account needed.')}</p>

      <div className={styles.filters}>
        <label className={styles.search}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="M13.2 13.2L17 17" /></svg>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search tools')} aria-label={t('Search tools')} />
        </label>
        <div className={styles.groups}>
          <LiquidTabs label={t('Subject')} active={['All', ...GROUPS].indexOf(group)}>
            {(['All', ...GROUPS] as const).map((g) => <button key={g} type="button" data-tab aria-pressed={group === g} onClick={() => setGroup(g)}>{t(g)}</button>)}
          </LiquidTabs>
        </div>
      </div>

      {GROUPS.map((g) => {
        const list = shown.filter((x) => x.group === g)
        if (!list.length) return null
        return (
          <section key={g} className={styles.section}>
            <h2>{t(g)}</h2>
            <div className={styles.grid}>
              {list.map((x) => {
                const Art = ART[x.slug], p = best(x.slug)
                return (
                  <article key={x.slug} data-glass className={`${ui.glass} ${ui.tilt} ${ui.liquid} ${styles.card}`} style={MOVE[x.slug] as CSSProperties}>
                    <LiquidLayer kind="card" />
                    <Link href={href(x)} className={styles.whole}><span className={styles.art}><Art /></span><span className={styles.text}><strong>{x.title}</strong><span>{bn ? x.bn : x.line}</span></span></Link>
                    {TRY[x.slug] && <Link href={`${href(x)}&try=1`} className={styles.try}>{t('Try it yourself')}{p !== null && <b>{t({ en: '{p}%', bn: '{p}%' }, { p })}</b>}</Link>}
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}

      {shown.length === 0 && (
        <p className={styles.none}>{t('No tool matches “{q}”.', { q: query })} <button type="button" onClick={() => { setQuery(''); setGroup('All') }}>{t('Show all tools')}</button></p>
      )}
      <Footer />
    </div>
  )
}
