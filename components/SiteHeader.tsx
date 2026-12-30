'use client'

import Tx from '@/components/ui/Tx'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import LangToggle from '@/components/LangToggle'
import MusicButton from '@/components/MusicButton'
import ThemeToggle from '@/components/ThemeToggle'
import { LiquidLayer, LiquidTabs } from '@/components/ui/Liquid'
import styles from './SiteHeader.module.css'

// Floating liquid glass menu. On phones the tabs move to the bottom, near the thumb.

const TABS = [
  { href: '/dashboard', label: 'Dashboard', d: 'M4 12.5 12 5l8 7.500M6.500 11v8h11v-8' },
  { href: '/courses', label: 'Courses', also: ['/lessons', '/journey'], d: 'M4 6.500c3-1.200 5.500-1 8 .8 2.500-1.800 5-2 8-.8v11.500c-3-1.200-5.500-1-8 .8-2.500-1.800-5-2-8-.8zM12 7.300v11.500' },
  { href: '/practice', label: 'Practice', d: 'M7.500 4.500h9v5a4.500 4.500 0 0 1-9 0zM7.500 6H4.500c0 3 1 4.500 3.300 4.700M16.500 6h3c0 3-1 4.500-3.300 4.700M12 14v3.500M8.500 20h7M10 20c0-1.700.7-2.500 2-2.500s2 .8 2 2.500' },
  { href: '/question-bank', label: 'Quiz', d: 'M9 9.500a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.100-1.500 2.200M12 17.500v.1M12 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17z' },
  { href: '/tools', label: 'Tools', d: 'M12 3.500 4.500 7.500v9l7.500 4 7.500-4v-9zM4.500 7.500l7.500 4 7.500-4M12 11.500v9' },
  { href: '/compiler', label: 'Compiler', d: 'M8.500 8 4 12l4.500 4M15.500 8l4.500 4-4.500 4M13.500 5.500l-3 13' },
]

export default function SiteHeader() {
  const [user, setUser] = useState<{ email?: string } | null>(null)
  const pathname = usePathname()

  // the menu stays while pages change, so it listens for login and logout
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  // slide as soon as a tab is pressed, even if the page needs a moment to load
  const [aim, setAim] = useState<{ from: string; to: number } | null>(null)
  const here = TABS.findIndex((t) => pathname.startsWith(t.href) || t.also?.some((a) => pathname.startsWith(a)))
  const active = aim?.from === pathname ? aim.to : here

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand}>
        <LiquidLayer kind="bar" />
        <span className={styles.logo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" />
        </span>
        <span className={styles.brandText}>Amusing Study Hall</span>
      </Link>

      <LiquidTabs as="nav" label="Main navigation" active={active} className={styles.nav}>
        {TABS.map((t, i) => (
          <Link key={t.href} href={t.href} data-tab draggable={false} onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setAim({ from: pathname, to: i }) }} aria-current={i === active ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.d} /></svg>
            <span><Tx>{t.label}</Tx></span>
          </Link>
        ))}
      </LiquidTabs>

      <div className={styles.right}>
        <LangToggle />
        <MusicButton />
        <ThemeToggle />
        {user ? (
          <Link href="/dashboard" className={styles.avatar} aria-label="Your dashboard">{user.email?.[0]?.toUpperCase() || '?'}</Link>
        ) : (
          <>
            <Link href="/login" className={styles.login}><LiquidLayer kind="button" /><span><Tx>Log in</Tx></span></Link>
            <Link href="/signup" className={styles.signup}><Tx>Sign up</Tx></Link>
          </>
        )}
      </div>
    </header>
  )
}
