'use client'

import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/theme-context'
import { SHAPES, type ShapeId } from './shapes'
import type { StudyScene } from './StudyScene'
import styles from './StudyHero.module.css'

// The live study scene on the home page. It moves on by itself every few seconds until
// somebody picks a shape. Without WebGL the old picture is shown.

export default function StudyHero() {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<StudyScene | null>(null)
  const { theme } = useTheme()
  const now = useRef(theme)
  const [shape, setShape] = useState<ShapeId>('idea')
  const [lamp, setLamp] = useState(true)
  const [flat, setFlat] = useState(false)
  const [auto, setAuto] = useState(true)

  useEffect(() => { now.current = theme; scene.current?.setTheme(theme) }, [theme])
  useEffect(() => { scene.current?.show(shape) }, [shape])

  useEffect(() => {
    let gone = false
    import('./StudyScene').then(({ StudyScene, nextShape }) => {
      if (gone || !host.current) return
      try {
        const s = new StudyScene(host.current, now.current)
        s.onLamp = setLamp
        s.onTap = () => { setAuto(false); setShape(nextShape) }
        scene.current = s
      } catch (e) { console.warn('3D scene unavailable', e); setFlat(true) }
    }).catch(() => setFlat(true))
    const wake = () => { if (!document.hidden) scene.current?.wake() }
    document.addEventListener('visibilitychange', wake)
    return () => { gone = true; document.removeEventListener('visibilitychange', wake); scene.current?.dispose(); scene.current = null }
  }, [])

  useEffect(() => {
    if (!auto || flat || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => { if (!document.hidden) setShape((s) => SHAPES[(SHAPES.findIndex((x) => x.id === s) + 1) % SHAPES.length].id) }, 6200)
    return () => clearInterval(id)
  }, [auto, flat])

  return (
    <div className={styles.wrap}>
      <div ref={host} className={styles.scene} role="img" aria-label="A student reads at a desk. Stars rise from the book and form a light bulb, code, a stack, a database, a matrix and a graduation cap.">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {flat && <img src="/hero-poster.jpg" alt="" className={styles.poster} />}
      </div>
      {!flat && (
        <div className={styles.row}>
          {SHAPES.map((s) => <button key={s.id} type="button" aria-pressed={s.id === shape} onClick={() => { setAuto(false); setShape(s.id) }}>{s.label}</button>)}
          <button type="button" className={styles.lamp} aria-pressed={lamp} aria-label={lamp ? 'Switch the lamp off' : 'Switch the lamp on'} onClick={() => scene.current?.toggleLamp()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 18h5M10.500 21h3M12 3a6 6 0 0 1 3.600 10.800c-.8.6-1.100 1.200-1.100 2.200h-5c0-1-.3-1.600-1.100-2.200A6 6 0 0 1 12 3z" /></svg>
          </button>
        </div>
      )}
    </div>
  )
}
