'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/lib/theme-context'
import type { Emblem, EmblemScene } from './EmblemScene'

export function emblemFor(title = ''): Emblem {
  if (/python/i.test(title)) return 'python'
  if (/java/i.test(title)) return 'java'
  if (/^algorithm/i.test(title)) return 'algo'
  if (/data ?structure|dsa|algorithm/i.test(title)) return 'dsa'
  if (/database|sql|oracle/i.test(title)) return 'database'
  if (/matrix|algebra|math/i.test(title)) return 'matrix'
  if (/\bc\b/i.test(title)) return 'c'
  return 'code'
}

/** A small 3D glass object. If the device can't draw it, the space simply stays empty. */
export default function CourseEmblem({ kind, className }: { kind: Emblem; className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<EmblemScene | null>(null)
  const { theme } = useTheme()
  const now = useRef(theme)
  useEffect(() => { now.current = theme; scene.current?.setTheme(theme) }, [theme])
  useEffect(() => {
    let gone = false
    import('./EmblemScene').then(({ EmblemScene }) => {
      if (gone || !host.current) return
      try { scene.current = new EmblemScene(host.current, now.current, kind) } catch {}
    }).catch(() => {})
    return () => { gone = true; scene.current?.dispose(); scene.current = null }
  }, [kind])
  return <div ref={host} className={className} aria-hidden="true" />
}
