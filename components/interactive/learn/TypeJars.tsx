'use client'

import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/theme-context'
import type { Jar, JarScene } from './JarScene'
import s from './learn.module.css'

const V = '#7c4dff', C = '#0fb5d8', G = '#f59e1b', R = '#ee4f8b', B = '#22b889'
const TYPES: Record<string, (Jar & { say: string })[]> = {
  c: [
    { name: 'char', size: 1, value: "'A'", color: R, say: "char: 1 byte. One letter, such as 'A'. Print it with %c." },
    { name: 'int', size: 4, value: '42', color: V, say: 'int: 4 bytes. Whole numbers up to about 2 billion. Print it with %d.' },
    { name: 'float', size: 4, value: '3.14', color: C, say: 'float: 4 bytes. About 6 correct digits. Print it with %f.' },
    { name: 'double', size: 8, value: '3.14159', color: G, say: 'double: 8 bytes. About 15 correct digits. Read it with %lf.' },
  ],
  java: [
    { name: 'boolean', size: 1, value: 'true', color: B, say: 'boolean: only true or false.' },
    { name: 'char', size: 2, value: "'A'", color: R, say: 'char: 2 bytes, so it can also hold Bangla letters.' },
    { name: 'int', size: 4, value: '42', color: V, say: 'int: 4 bytes. The usual choice for whole numbers.' },
    { name: 'double', size: 8, value: '3.14159', color: G, say: 'double: 8 bytes. The usual choice for numbers with a point.' },
  ],
  python: [
    { name: 'bool', size: 3, value: 'True', color: B, say: 'bool: True or False, with a capital letter.' },
    { name: 'int', size: 3, value: '42', color: V, say: 'int: whole numbers of any length. Python makes the jar bigger when needed.' },
    { name: 'float', size: 3, value: '3.14', color: C, say: 'float: numbers with a point.' },
    { name: 'str', size: 3, value: '"cha"', color: G, say: 'str: text, always in quotes.' },
  ],
}

export default function TypeJars({ lang = 'python' }: { lang?: string }) {
  const list = TYPES[lang] ?? TYPES.python
  const { theme } = useTheme()
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<JarScene | null>(null)
  const [pick, setPick] = useState(1)
  const [flat, setFlat] = useState(false)
  const first = useRef({ theme, pick })

  useEffect(() => {
    let gone = false
    const el = host.current
    if (!el) return
    // build the 3D jars only when the reader gets near them
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      import('./JarScene').then(({ JarScene }) => {
        if (gone) return
        try { scene.current = new JarScene(el, first.current.theme, list); scene.current.pour(first.current.pick) } catch { setFlat(true) }
      }).catch(() => setFlat(true))
    }, { rootMargin: '300px' })
    io.observe(el)
    return () => { gone = true; io.disconnect(); scene.current?.dispose(); scene.current = null }
  }, [list])
  useEffect(() => { first.current = { theme, pick }; scene.current?.setTheme(theme) }, [theme, pick])
  useEffect(() => { scene.current?.pour(pick) }, [pick])

  return (
    <div className={s.card}>
      <div ref={host} className={s.jars} hidden={flat} />
      {flat && <div className={s.flatJars}>{list.map((j, i) => <span key={j.name} className={i === pick ? s.flatOn : ''} style={{ ['--c' as string]: j.color, ['--s' as string]: `${44 + Math.sqrt(j.size) * 22}px` }}><b>{j.value}</b>{j.name}</span>)}</div>}
      <div className={s.row} style={{ justifyContent: 'center' }}>{list.map((j, i) => <button key={j.name} type="button" aria-pressed={pick === i} className={`${s.btn} ${pick === i ? s.btnOn : ''}`} onClick={() => setPick(i)}>{j.name}</button>)}</div>
      <p className={s.say} role="status" style={{ textAlign: 'center' }}>{list[pick].say}</p>
    </div>
  )
}
