'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import ToolGlyph from '@/components/tools/ToolGlyph'
import { TOOLS } from '@/components/tools/registry'
import { useTheme } from '@/lib/theme-context'
import { display } from '@/lib/fonts'
import { DEMOS, type Show } from './demos'
import styles from './Showcase.module.css'

// The highlight of the home page: real tools playing by themselves. When one show ends
// the next begins, until somebody picks one. The strip below comes from the registry.

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const list = TOOLS.filter((t) => t.group === 'Data structures' || t.group === 'Algorithms')

export default function ToolsShowcase() {
  const { theme } = useTheme()
  const host = useRef<HTMLDivElement>(null)
  const [pick, setPick] = useState(0)
  const [say, setSay] = useState('')
  const [near, setNear] = useState(false)
  const [flat, setFlat] = useState(false)
  const live = useRef({ theme, seen: false, chosen: false, show: null as Show | null })
  const demo = DEMOS[pick]

  useEffect(() => { live.current.theme = theme; live.current.show?.scene.setTheme(theme) }, [theme])
  useEffect(() => {
    const me = live.current
    const o = new IntersectionObserver(([e]) => { me.seen = e.isIntersecting; if (e.isIntersecting) setNear(true) }, { threshold: 0.25 })
    if (host.current) o.observe(host.current)
    return () => o.disconnect()
  }, [])

  useEffect(() => {
    if (!near || flat) return
    let gone = false
    const me = live.current, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const go = async () => {
      let show: Show
      try { show = await DEMOS[pick].build(host.current!, me.theme) } catch (e) { console.warn('3D view unavailable', e); if (!gone) setFlat(true); return }
      if (gone) { show.scene.dispose(); return }
      me.show = show
      await wait(700)
      for (const b of show.beats) {
        while (!gone && (!me.seen || document.hidden)) await wait(300)
        if (gone) return
        setSay(b.say)
        await Promise.all([b.run(), wait(b.ms)])
      }
      await wait(1900)
      if (!gone && !me.chosen && !still) setPick((p) => (p + 1) % DEMOS.length)
    }
    void go()
    return () => { gone = true; me.show?.scene.dispose(); me.show = null; setSay('') }
  }, [pick, near, flat])

  return (
    <section className={styles.wrap}>
      <h2 className={display.className}>See the code move</h2>
      <p>{TOOLS.length} free tools that open algorithms up like a toy. This one is running right now.</p>
      <div className={styles.show}>
        <div className={styles.names} role="group" aria-label="Choose a tool to watch">
          {DEMOS.map((d, i) => (
            <button key={d.slug} type="button" aria-pressed={i === pick} onClick={() => { live.current.chosen = true; setPick(i) }}>
              <ToolGlyph slug={d.slug} /><span><strong>{d.name}</strong><span>{d.hook}</span></span>
            </button>
          ))}
        </div>
        <div className={styles.stage}>
          <div ref={host} className={styles.canvas} role="img" aria-label={`${demo.name}, playing by itself`} />
          {flat && <div className={styles.flat}><ToolGlyph slug={demo.slug} /></div>}
          <div className={styles.foot}><p>{say || demo.hook}</p><Link href={`/tools?tool=${demo.slug}`}>Try it yourself</Link></div>
        </div>
      </div>
      <div className={styles.strip}>
        {list.map((t) => <Link key={t.slug} href={`/tools?tool=${t.slug}`}><ToolGlyph slug={t.slug} />{t.title}</Link>)}
        <Link href="/tools" className={styles.all}>All {TOOLS.length} tools</Link>
      </div>
    </section>
  )
}
