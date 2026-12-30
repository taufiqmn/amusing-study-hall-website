'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { LiquidLayer, LiquidTabs } from '@/components/ui/Liquid'
import styles from './WishBox.module.css'

// "Make a wish": students write what they want, and it lands in the feedback table
// (see supabase/feedback.sql). Open it from anywhere with  openWish()  or <WishLink>.

type Kind = 'idea' | 'lesson' | 'broken' | 'love'
const KINDS: { id: Kind; tab: string; ask: string; hint: string; starts: string[] }[] = [
  { id: 'idea', tab: 'An idea', ask: 'If you could add one thing here, what would it be?', hint: 'A tool, a game, a colour, anything…', starts: ['I wish there was a tool for ', 'It would be fun if ', 'Please make it easier to '] },
  { id: 'lesson', tab: 'A lesson', ask: 'Which topic keeps you stuck?', hint: 'The one your teacher rushed through…', starts: ['I never understood ', 'Please teach ', 'Before my exam I need '] },
  { id: 'broken', tab: 'A problem', ask: 'What did not work?', hint: 'What did you press, and what happened?', starts: ['This button does nothing: ', 'On my phone ', 'The answer looks wrong in '] },
  { id: 'love', tab: 'Something nice', ask: 'What did you enjoy? It tells us what to make more of.', hint: 'The part that finally clicked…', starts: ['I finally understood ', 'My favourite part is ', 'More of this please: '] },
]
const MAIL = 'tr325031@gmail.com' // the same address as on the privacy page

export const openWish = (kind: Kind = 'idea') => window.dispatchEvent(new CustomEvent('ash-wish', { detail: kind }))

export function WishLink({ className, kind, children }: { className?: string; kind?: Kind; children: React.ReactNode }) {
  return <button type="button" className={className} onClick={() => openWish(kind)}>{children}</button>
}

const Star = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c.9 5.300 2.900 8 9.500 9.500-6.600 1.500-8.600 4.200-9.500 9.500-.9-5.300-2.900-8-9.500-9.500 6.600-1.500 8.600-4.200 9.500-9.500z" /></svg>

export default function WishBox() {
  const path = usePathname()
  const box = useRef<HTMLDialogElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)
  const [kind, setKind] = useState<Kind>('idea')
  const [text, setText] = useState('')
  const [contact, setContact] = useState('')
  const [state, setState] = useState<'write' | 'sending' | 'sent' | 'failed'>('write')
  const now = KINDS.find((k) => k.id === kind)!
  const left = 1000 - text.length

  useEffect(() => {
    const open = (e: Event) => {
      setKind((e as CustomEvent<Kind>).detail); setState('write')
      if (!box.current?.open) box.current?.showModal()
      area.current?.focus()
    }
    window.addEventListener('ash-wish', open)
    return () => window.removeEventListener('ash-wish', open)
  }, [])

  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (text.trim().length < 3 || state === 'sending') { area.current?.focus(); return }
    setState('sending')
    const { error } = await supabase.from('feedback').insert({ kind, message: text.trim(), contact: contact.trim() || null, page: path })
    if (error) { console.warn('wish not saved:', error.message); setState('failed'); return }
    setState('sent'); setText('')
  }
  const start = (s: string) => { setText((t) => (t.trim() && !KINDS.some((k) => k.starts.includes(t)) ? t : s)); area.current?.focus() }

  return (
    <>
      <button type="button" className={styles.fab} onClick={() => openWish()}>
        <LiquidLayer kind="button" />
        <Star /><span>Make a wish</span>
      </button>

      <dialog ref={box} className={styles.box} aria-labelledby="wish-title" onClick={(e) => { if (e.target === box.current) box.current?.close() }}>
        <div className={styles.inner}>
          <button type="button" className={styles.close} aria-label="Close" onClick={() => box.current?.close()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          {state === 'sent' ? (
            <div className={styles.sent} role="status">
              <div className={styles.sky} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 96 + 2}%`, top: `${(i * 53) % 88 + 4}%`, animationDelay: `${(i % 5) * 0.3}s` }} />)}<b><Star /></b></div>
              <h2 id="wish-title">Your star is up there now</h2>
              <p>It went straight to the student who builds this site. Thank you for making it better for everyone.</p>
              <div className={styles.row}>
                <button type="button" className={styles.send} onClick={() => box.current?.close()}>Back to studying</button>
                <button type="button" className={styles.plain} onClick={() => setState('write')}>One more wish</button>
              </div>
            </div>
          ) : (
            <form onSubmit={send}>
              <h2 id="wish-title">Make a wish</h2>
              <p className={styles.sub}>One student builds this site, and your words decide what comes next.</p>
              <div className={styles.tabs}>
                <LiquidTabs label="What is it about?" active={KINDS.findIndex((k) => k.id === kind)}>
                  {KINDS.map((k) => <button key={k.id} type="button" data-tab aria-pressed={k.id === kind} onClick={() => setKind(k.id)}>{k.tab}</button>)}
                </LiquidTabs>
              </div>
              <label htmlFor="wish-text" className={styles.ask}>{now.ask}</label>
              <textarea id="wish-text" ref={area} rows={4} maxLength={1000} value={text} placeholder={now.hint} onChange={(e) => { setText(e.target.value); if (state === 'failed') setState('write') }} />
              <div className={styles.starts}>{now.starts.map((s) => <button key={s} type="button" onClick={() => start(s)}>{s.trim()}…</button>)}</div>
              <label className={styles.contact}><span>Want an answer? Leave an email or Facebook name, or leave this empty.</span>
                <input value={contact} maxLength={120} autoComplete="email" onChange={(e) => setContact(e.target.value)} />
              </label>
              {state === 'failed' && <p className={styles.fail} role="alert">It could not be sent. Your words are still here. Try again, or <a href={`mailto:${MAIL}?subject=${encodeURIComponent('A wish for Amusing Study Hall')}&body=${encodeURIComponent(text)}`}>send it by email</a>.</p>}
              <div className={styles.row}>
                <button type="submit" className={styles.send} disabled={text.trim().length < 3 || state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send it to the stars'}</button>
                {left < 200 && <span className={styles.left}>{left} letters left</span>}
              </div>
              <p className={styles.sub}>You can write in Bangla or English. বাংলায়ও লিখতে পারো।</p>
            </form>
          )}
        </div>
      </dialog>
    </>
  )
}
