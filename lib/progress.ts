'use client'

import { useSyncExternalStore } from 'react'
import { supabase } from '@/lib/supabase'

// Steps finished in a journey and best results in the tools' "Try it yourself".
// Everybody gets them saved in this browser. Logged-in students also get them saved in
// their account (table learn_steps, see supabase/journey_practice.sql).

export type Track = 'python' | 'c' | 'tools'
export type Done = { score: number; tries: number; rounds: number; at: string }
type Book = Record<string, Done> // "python/hello-1"
const KEY = 'ash-steps'

let book: Book = {}
let user: string | null = null
let started = false
const EMPTY: Book = {}
const subs = new Set<() => void>()
const tell = () => { try { localStorage.setItem(KEY, JSON.stringify(book)) } catch {} subs.forEach((f) => f()) }

const row = (k: string, d: Done) => { const i = k.indexOf('/'); return { user_id: user, track: k.slice(0, i), step: k.slice(i + 1), score: d.score, tries: d.tries, rounds: d.rounds, done_at: d.at } }
const send = async (rows: ReturnType<typeof row>[]) => {
  if (!user || !rows.length) return
  const { error } = await supabase.from('learn_steps').upsert(rows, { onConflict: 'user_id,track,step' })
  if (error) console.warn('progress stays in this browser only:', error.message)
}
const better = (a: Done | undefined, b: Done): Done => (a ? { score: Math.max(a.score, b.score), tries: Math.min(a.tries, b.tries), rounds: Math.max(a.rounds, b.rounds), at: a.at < b.at ? a.at : b.at } : b)

async function sync(id: string | null) {
  // somebody else's steps must not flow into this account
  let owner: string | null = null
  try { owner = localStorage.getItem(KEY + '-of') } catch {}
  if (id && owner && owner !== id) book = {}
  user = id
  if (!id) return
  try { localStorage.setItem(KEY + '-of', id) } catch {}
  const { data, error } = await supabase.from('learn_steps').select('track, step, score, tries, rounds, done_at').eq('user_id', id)
  if (error || !data) { tell(); return }
  const cloud: Book = {}
  for (const r of data) cloud[`${r.track}/${r.step}`] = { score: r.score, tries: r.tries, rounds: r.rounds, at: r.done_at }
  const mine = book
  book = { ...cloud }
  const news: string[] = []
  for (const k in mine) { const m = better(cloud[k], mine[k]); book[k] = m; const c = cloud[k]; if (!c || c.score !== m.score || c.rounds !== m.rounds) news.push(k) }
  tell()
  await send(news.map((k) => row(k, book[k])))
}

function start() {
  if (started) return
  started = true
  try { book = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch {}
  void supabase.auth.getUser().then(({ data }) => sync(data.user?.id ?? null))
  supabase.auth.onAuthStateChange((e, s) => { const id = s?.user?.id ?? null; if (e !== 'INITIAL_SESSION' && e !== 'TOKEN_REFRESHED' && id !== user) setTimeout(() => void sync(id), 0) })
}

export const useSteps = () => useSyncExternalStore((f) => { start(); subs.add(f); f(); return () => { subs.delete(f) } }, () => book, () => EMPTY)

/** score 0-100, tries = how many attempts this step needed */
export function finishStep(track: Track, step: string, score = 100, tries = 1) {
  const k = `${track}/${step}`, old = book[k]
  const d: Done = { score: Math.max(score, old?.score ?? 0), tries: Math.min(tries, old?.tries ?? tries), rounds: (old?.rounds ?? 0) + 1, at: old?.at ?? new Date().toISOString() }
  book = { ...book, [k]: d }
  tell()
  void send([row(k, d)])
}
