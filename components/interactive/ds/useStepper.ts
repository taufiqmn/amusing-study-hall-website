'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type Pace = 'slow' | 'normal' | 'fast' | 'step'
const FACTOR: Record<Pace, number> = { slow: 0.6, normal: 1, fast: 2.2, step: 1 }
export const paceSpeed = (p: Pace) => FACTOR[p]

/** Paces an operation: timed pauses, or one click per step for teaching. */
export function useStepper() {
  const [pace, setPaceState] = useState<Pace>('normal')
  const [busy, setBusy] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const paceRef = useRef<Pace>('normal')
  const busyRef = useRef(false)
  const release = useRef<(() => void) | null>(null)

  const next = useCallback(() => {
    const go = release.current
    release.current = null
    setWaiting(false)
    go?.()
  }, [])

  const setPace = useCallback((p: Pace) => {
    paceRef.current = p
    setPaceState(p)
    if (p !== 'step') next() // never leave an operation stuck on a step
  }, [next])

  const pause = useCallback((ms: number) => {
    if (paceRef.current === 'step') {
      return new Promise<void>((r) => { release.current = r; setWaiting(true) })
    }
    return new Promise<void>((r) => setTimeout(r, ms / FACTOR[paceRef.current]))
  }, [])

  const run = useCallback(async (job: () => Promise<void>) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    try { await job() } finally { busyRef.current = false; setBusy(false) }
  }, [])

  useEffect(() => () => { release.current?.() }, [])

  return { pace, setPace, busy, waiting, next, pause, run }
}
