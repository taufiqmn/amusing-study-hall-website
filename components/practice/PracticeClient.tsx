'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import ui from '@/components/ui/Glass.module.css'
import Rich from '@/components/ui/Rich'
import Party from '@/components/ui/Party'
import Footer from '@/components/Footer'
import CodeEditor, { Code, Screen } from '@/components/journey/CodeEditor'
import { checkCode, type Verdict } from '@/components/journey/check'
import { num, useLang, useT, type L } from '@/lib/lang'
import { loadPython, sameOutput } from '@/lib/py'
import { supabase } from '@/lib/supabase'
import { LEVELS, nextQuestion, type Question } from './questions'
import j from '@/components/journey/Journey.module.css'
import styles from './Practice.module.css'

// One game: answer until three hearts are gone or you stop. Five right answers in a level
// open the next level. Logged-in students can put their best game on the leaderboard
// (supabase/journey_practice.sql); everybody else keeps a record in this browser.

const b = (en: string, bn: string): L => ({ en, bn })
const HEARTS = 3, CLIMB = 5, KEY = 'ash-practice-best'
type Leader = { place: number; nickname: string; score: number; right_count: number; me: boolean }
type Miss = { q: Question; mine: string }
type Game = { level: number; score: number; right: number; asked: number; streak: number; inLevel: number; hearts: number; misses: Miss[] }
type End = { game: Game; best: number; record: boolean; place: number | null; nickname: string | null; saved: boolean }
const plain = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/, /g, ',')
const readBest = () => { try { return Number(localStorage.getItem(KEY)) || 0 } catch { return 0 } }
const shuffle = (n: number) => { const r = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [r[i], r[k]] = [r[k], r[i]] } return r }
const Heart = ({ on }: { on: boolean }) => <svg viewBox="0 0 24 24" className={on ? styles.heart : styles.gone} aria-hidden="true"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700c0 6.200-8.500 11.200-8.500 11.200z" /></svg>

function Board({ rows, state }: { rows: Leader[]; state: 'loading' | 'ready' | 'off' }) {
  const t = useT(), lang = useLang()
  return (
    <section className={`${ui.glass} ${styles.board}`}>
      <h2>{t(b('Leaderboard', 'সেরাদের তালিকা'))}</h2>
      {state === 'loading' ? <p>{t(b('Loading…', 'আসছে…'))}</p> : state === 'off' ? <p>{t(b('The leaderboard is not reachable right now. You can still play.', 'তালিকাটা এখন পাওয়া যাচ্ছে না। খেলা চলবে।'))}</p>
        : rows.length === 0 ? <p>{t(b('Nobody is here yet. The first place is free.', 'এখনো কেউ নেই। প্রথম জায়গাটা খালি।'))}</p>
        : <ol>{rows.map((r, i) => <li key={i} data-me={r.me || undefined} data-top={r.place <= 3 ? r.place : undefined}><b>{num(r.place, lang)}</b><span>{r.nickname}{r.me && <em>{t(b('you', 'তুমি'))}</em>}</span><strong>{num(r.score, lang)}</strong></li>)}</ol>}
    </section>
  )
}

function Card({ q, onAnswer }: { q: Question; onAnswer: (ok: boolean, mine: string) => void }) {
  const t = useT()
  const [text, setText] = useState('')
  const [code, setCode] = useState(q.kind === 'code' ? q.start ?? '' : '')
  const [order] = useState(() => shuffle(q.kind === 'mcq' ? q.options.length : 0))
  const [picked, setPicked] = useState<number | null>(null)
  const [v, setV] = useState<Verdict | null>(null)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const first = useRef<HTMLInputElement>(null)
  useEffect(() => { first.current?.focus() }, [])
  const end = (ok: boolean, mine: string) => { setOver(true); onAnswer(ok, mine) }

  return (
    <section className={`${ui.glass} ${j.sheet}`}>
      <h2 className={j.ask}><Rich>{t(q.ask)}</Rich></h2>
      {q.code && <Code>{q.code}</Code>}
      {q.kind === 'type' && (over ? null : <form className={j.guess} onSubmit={(e) => { e.preventDefault(); if (text.trim()) end(sameOutput(plain(text), plain(q.out)), text.trim()) }}>
        <input ref={first} value={text} onChange={(e) => setText(e.target.value)} aria-label={t(b('Your answer', 'তোমার উত্তর'))} placeholder={t(b('Your answer', 'তোমার উত্তর'))} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <button type="submit" className={j.main} disabled={!text.trim()}>{t(b('Check', 'দেখো'))}</button></form>)}
      {q.kind === 'mcq' && <div className={j.options}>{order.map((i) => { const o = q.options[i], s = typeof o === 'string' ? o : t(o); return <button key={i} type="button" aria-disabled={over} data-state={over ? (i === q.right ? 'right' : i === picked ? 'wrong' : undefined) : undefined} onClick={() => { if (over) return; setPicked(i); end(i === q.right, s) }}>{typeof o === 'string' ? <code>{o}</code> : s}</button> })}</div>}
      {q.kind === 'code' && <>
        <div style={{ width: '100%' }}><CodeEditor value={code} onChange={setCode} label={t(b('Write your code here', 'এখানে কোড লেখো'))} badLine={v && !v.ok ? v.line : null} /></div>
        {v?.screen ? <div style={{ width: '100%' }}><Screen label={t(b('Your screen', 'তোমার পর্দা'))} tone={v.ok ? 'good' : 'bad'}>{v.screen}</Screen></div> : null}
        {!over && <div className={j.row}>
          <button type="button" className={j.main} disabled={busy || !code.trim()} onClick={async () => {
            setBusy(true)
            try { const r = await checkCode(code, q.task); setV(r); if (r.ok || (v && !v.ok)) end(r.ok, code) } catch { setV({ ok: false, screen: '', say: b('Python could not be loaded. Check your internet.', 'Python লোড হয়নি। ইন্টারনেট দেখো।') }) }
            setBusy(false)
          }}>{busy ? t(b('Checking…', 'দেখা হচ্ছে…')) : t(b('Run and check', 'চালাও আর দেখো'))}</button>
          <span className={styles.soft}>{v && !v.ok ? <Rich>{`${t(v.say)} ${t(b('One more try before it costs a heart.', 'আর একবার চেষ্টা, তারপর একটা হার্ট যাবে।'))}`}</Rich> : t(b('You have two tries.', 'দুইবার চেষ্টা করতে পারবে।'))}</span>
        </div>}
      </>}
    </section>
  )
}

export default function PracticeClient() {
  const t = useT(), lang = useLang()
  const [me, setMe] = useState<string | null>(null)
  const [best, setBest] = useState(0)
  const [board, setBoard] = useState<{ rows: Leader[]; state: 'loading' | 'ready' | 'off' }>({ rows: [], state: 'loading' })
  const [game, setGame] = useState<Game | null>(null)
  const [q, setQ] = useState<Question | null>(null)
  const [n, setN] = useState(0)
  const [result, setResult] = useState<{ ok: boolean; add: number; up: boolean } | null>(null)
  const [end, setEnd] = useState<End | null>(null)
  const [party, setParty] = useState(0)
  const round = useRef<Promise<string | null>>(Promise.resolve(null))
  const top = useRef<HTMLDivElement>(null)

  const loadBoard = useCallback(async () => {
    const { data, error } = await supabase.rpc('practice_leaders')
    setBoard(error ? { rows: [], state: 'off' } : { rows: (data ?? []) as Leader[], state: 'ready' })
  }, [])
  useEffect(() => {
    void loadPython().catch(() => {})
    const start = async () => {
      setBest(readBest())
      void loadBoard()
      const { data } = await supabase.auth.getUser()
      setMe(data.user?.id ?? null)
      if (!data.user) return
      const { data: mine } = await supabase.rpc('my_practice')
      if (mine?.best) setBest((x) => Math.max(x, mine.best))
    }
    void start()
  }, [loadBoard])

  const begin = (level: number) => {
    round.current = me ? Promise.resolve(supabase.rpc('start_practice')).then(({ data }) => (data as string) ?? null, () => null) : Promise.resolve(null)
    setGame({ level, score: 0, right: 0, asked: 0, streak: 0, inLevel: 0, hearts: HEARTS, misses: [] })
    setQ(nextQuestion(level)); setN(1); setResult(null); setEnd(null)
    top.current?.scrollIntoView({ block: 'start' })
  }
  const answer = (ok: boolean, mine: string) => {
    if (!game || !q) return
    const streak = ok ? game.streak + 1 : 0
    const add = ok ? LEVELS[q.level].points + Math.min(5, streak - 1) * 2 : 0
    const up = ok && game.inLevel + 1 >= CLIMB && game.level < LEVELS.length - 1
    setGame({ ...game, score: game.score + add, right: game.right + (ok ? 1 : 0), asked: game.asked + 1, streak, hearts: game.hearts - (ok ? 0 : 1), level: game.level + (up ? 1 : 0), inLevel: up ? 0 : game.inLevel + (ok ? 1 : 0), misses: ok ? game.misses : [...game.misses, { q, mine }] })
    setResult({ ok, add, up })
    if (ok) setParty((p) => p + 1)
  }
  const finish = async () => {
    if (!game) return
    const old = Math.max(best, readBest())
    const e: End = { game, best: Math.max(old, game.score), record: game.score > old, place: null, nickname: null, saved: false }
    try { localStorage.setItem(KEY, String(e.best)) } catch {}
    const id = await round.current
    if (id && game.asked) {
      const { data, error } = await supabase.rpc('finish_practice', { p_round: id, p_score: game.score, p_right: game.right, p_asked: game.asked })
      if (!error && data) Object.assign(e, { best: Math.max(e.best, data.best), place: data.nickname ? data.place : null, nickname: data.nickname, saved: true })
      else if (error) console.warn('score not saved:', error.message)
      void loadBoard()
    }
    setBest(e.best); setEnd(e); setGame(null); setQ(null)
    if (e.record && game.score) setParty((p) => p + 1)
    top.current?.scrollIntoView({ block: 'start' })
  }
  const forward = () => { if (!game) return; if (game.hearts <= 0) { void finish(); return } setQ(nextQuestion(game.level)); setN((x) => x + 1); setResult(null); top.current?.scrollIntoView({ block: 'start' }) }

  if (game && q) {
    const right = q.kind === 'type' ? q.out : q.kind === 'mcq' ? (typeof q.options[q.right] === 'string' ? (q.options[q.right] as string) : t(q.options[q.right])) : null
    return (
      <div className={`${ui.wrap} ${j.play}`} ref={top}>
        <Party go={party} />
        <div className={styles.hud}>
          <span className={styles.hearts} role="img" aria-label={t(b('{n} hearts left', '{n}টা হার্ট বাকি'), { n: game.hearts })}>{Array.from({ length: HEARTS }, (_, i) => <Heart key={i} on={i < game.hearts} />)}</span>
          <span className={styles.score}><b>{num(game.score, lang)}</b>{t(b('points', 'পয়েন্ট'))}</span>
          <span className={styles.lvl}>{t(LEVELS[result ? q.level : game.level].name)}{game.streak > 1 && <em>{t(b('{n} in a row', 'টানা {n}টা'), { n: game.streak })}</em>}</span>
          <button type="button" className={ui.pill} onClick={() => void finish()}>{t(b('Stop here', 'এখানেই থামি'))}</button>
        </div>
        <Card key={n} q={q} onAnswer={answer} />
        {result && !result.ok && q.kind === 'code' && <div className={styles.solution}><p>{t(b('One correct answer', 'একটা সঠিক উত্তর'))}</p><Code>{q.task.answer}</Code></div>}
        <div className={j.verdict} data-tone={result ? (result.ok ? 'good' : 'bad') : undefined} role="status">
          <p>{!result ? t(b('Question {n}', 'প্রশ্ন {n}'), { n }) : <><strong>{result.ok ? t(b('+{n} points.', '+{n} পয়েন্ট।'), { n: result.add }) : right !== null ? t(b('The answer is {x}.', 'উত্তর হলো {x}।'), { x: right }) : t(b('Not this time.', 'এবার হলো না।'))} </strong><Rich>{t(q.why)}</Rich>{result.up && ` ${t(b('You move up to {x}!', 'তুমি উঠে গেলে: {x}!'), { x: t(LEVELS[game.level].name) })}`}</>}</p>
          {result && <button type="button" className={j.main} onClick={forward} autoFocus>{t(game.hearts <= 0 ? b('See my result', 'ফলাফল দেখি') : b('Next question', 'পরের প্রশ্ন'))}</button>}
        </div>
      </div>
    )
  }

  return (
    <div className={ui.wrap} ref={top}>
      <Party go={party} big />
      {end ? <Result end={end} loggedIn={!!me} again={() => begin(0)} levels={() => setEnd(null)} onNamed={(nick) => { setEnd({ ...end, nickname: nick }); void loadBoard() }} /> : (
        <header><h1 className={ui.title}>{t(b('How far can you go?', 'কত দূর যেতে পারবে?'))}</h1>
          <p className={ui.lead}>{t(b('Python questions, one after another. Three hearts, more points for harder levels, and a bonus for every answer in a row.', 'একটার পর একটা Python প্রশ্ন। তিনটা হার্ট, কঠিন লেভেলে বেশি পয়েন্ট, আর টানা ঠিক উত্তরে বোনাস।'))}</p></header>
      )}
      <div className={styles.lobby}>
        <section>
          <h2 className={styles.h2}>{t(b('Where do you want to start?', 'কোথা থেকে শুরু করতে চাও?'))}</h2>
          <div className={styles.levels}>
            {LEVELS.map((l, i) => <button key={i} type="button" data-glass className={`${ui.glass} ${styles.level}`} onClick={() => begin(i)}><span className={styles.steps} aria-hidden="true">{LEVELS.map((_, k) => <i key={k} data-on={k <= i || undefined} />)}</span><strong>{t(l.name)}</strong><span>{t(l.line)}</span><em>{t(b('{n} points each', 'প্রতিটায় {n} পয়েন্ট'), { n: l.points })}</em></button>)}
          </div>
          <p className={j.fine}>{t(b('After 5 right answers you move up a level by yourself.', '৫টা ঠিক উত্তর দিলে নিজে থেকেই পরের লেভেলে উঠবে।'))} {best > 0 && <strong>{t(b('Your record: {n}.', 'তোমার রেকর্ড: {n}।'), { n: best })}</strong>}</p>
          <p className={j.fine}>{t(b('Never written Python before?', 'আগে কখনো Python লেখোনি?'))} <Link href="/journey">{t(b('Take the journey first', 'আগে যাত্রাটা করো'))}</Link></p>
        </section>
        <Board {...board} />
      </div>
      <Footer />
    </div>
  )
}

function Result({ end, loggedIn, again, levels, onNamed }: { end: End; loggedIn: boolean; again: () => void; levels: () => void; onNamed: (n: string | null) => void }) {
  const t = useT()
  const { game } = end
  const [name, setName] = useState(end.nickname ?? '')
  const [say, setSay] = useState('')
  const save = async (e: FormEvent) => {
    e.preventDefault()
    const { data, error } = await supabase.rpc('set_practice_nickname', { p_name: name })
    if (error) setSay(t(b('That nickname is not possible. Use 2 to 20 letters, no phone number, no email.', 'এই নাম চলবে না। ২ থেকে ২০ অক্ষর দাও, ফোন নম্বর বা ইমেইল নয়।')))
    else { setSay(t(data ? b('You are on the board as {x}.', 'তালিকায় তোমার নাম {x}।') : b('You are off the board.', 'তালিকা থেকে তোমার নাম সরেছে।'), { x: String(data ?? '') })); onNamed(data as string | null) }
  }
  return (
    <section className={`${ui.glass} ${j.sheet} ${styles.result}`} role="status">
      <h1>{t(end.record && game.score ? b('Congratulations, a new record!', 'অভিনন্দন, নতুন রেকর্ড!') : game.score ? b('Good game', 'ভালো খেলেছ') : b('Everybody starts somewhere', 'সবাই কোথাও না কোথাও শুরু করে'))}</h1>
      <p className={styles.big}><b>{t('{n}', { n: game.score })}</b> {t(b('points', 'পয়েন্ট'))}</p>
      <p>{t(b('{r} of {a} answers right, that is {p}%. Your best game is {n} points.', '{a}টার মধ্যে {r}টা ঠিক, মানে {p}%। তোমার সেরা খেলা {n} পয়েন্ট।'), { r: game.right, a: game.asked, p: game.asked ? Math.round((game.right / game.asked) * 100) : 0, n: end.best })}{end.place ? ` ${t(b('You are number {n} on the leaderboard.', 'সেরাদের তালিকায় তুমি {n} নম্বরে।'), { n: end.place })}` : ''}</p>
      {end.saved ? (
        <form className={styles.nick} onSubmit={save}><label htmlFor="nick">{t(b('Nickname for the leaderboard. Everybody can see it, so do not use your full name.', 'সেরাদের তালিকার জন্য ডাকনাম। সবাই দেখবে, তাই পুরো নাম দিও না।'))}</label><div className={j.guess}><input id="nick" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} autoComplete="off" /><button type="submit" className={j.main} disabled={!name.trim() && !end.nickname}>{t(!name.trim() && end.nickname ? b('Take me off', 'নাম সরাও') : b('Save', 'রাখো'))}</button></div>{say && <p>{say}</p>}</form>
      ) : <p className={styles.soft}>{t(loggedIn ? b('This score could not be saved online. Your record is kept in this browser.', 'স্কোরটা অনলাইনে রাখা যায়নি। রেকর্ড এই ব্রাউজারে আছে।') : b('Your record is kept in this browser. Log in before a game to get on the leaderboard.', 'রেকর্ড এই ব্রাউজারে আছে। তালিকায় উঠতে হলে খেলার আগে লগ ইন করো।'))}</p>}
      {game.misses.length > 0 && (
        <details className={styles.misses} open><summary>{t(b('What went wrong', 'কোথায় ভুল হলো'))}</summary>
          {game.misses.map((m, i) => { const q = m.q; return (
            <article key={i}><h3><Rich>{t(q.ask)}</Rich></h3>{q.code && <Code>{q.code}</Code>}
              {q.kind === 'code' ? <><p>{t(b('Your code', 'তোমার কোড'))}</p><Code>{m.mine}</Code><p>{t(b('One correct answer', 'একটা সঠিক উত্তর'))}</p><Code>{q.task.answer}</Code></>
                : <p>{t(b('You said', 'তুমি বলেছ'))} <s>{m.mine}</s>. {t(b('Right is', 'ঠিক হলো'))} <b>{q.kind === 'type' ? q.out : t(q.options[q.right])}</b>.</p>}
              <p><Rich>{t(q.why)}</Rich></p></article>) })}
        </details>
      )}
      <div className={j.row}><button type="button" className={j.main} onClick={again}>{t(b('Play again', 'আবার খেলো'))}</button><button type="button" className={ui.pill} onClick={levels}>{t(b('Choose a level', 'লেভেল বেছে নাও'))}</button></div>
    </section>
  )
}
