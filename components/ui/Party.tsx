'use client'

import { useEffect, useRef } from 'react'

/** Stars fly up once. Give it a new `go` number to fire again; 0 = quiet. */
export default function Party({ go, big = false }: { go: number; big?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext('2d')
    if (!go || !cv || !c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const W = (cv.width = innerWidth), H = (cv.height = innerHeight), hues = ['#ffd45c', '#8f6bff', '#2fd3f2', '#ff6fa5', '#ffffff']
    const n = big ? 150 : 46
    const bits = Array.from({ length: n }, (_, i) => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.72, vx: (Math.random() - 0.5) * (big ? 22 : 14), vy: -9 - Math.random() * (big ? 17 : 10), r: 4 + Math.random() * 7, a: Math.random() * 6, c: hues[i % 5] }))
    let raf = 0, t = 0, last = performance.now()
    const draw = (now: number) => {
      const k = Math.min(3, (now - last) / 16.7); last = now; t += k
      c.clearRect(0, 0, W, H)
      for (const b of bits) {
        b.x += b.vx * k; b.y += b.vy * k; b.vy += 0.42 * k; b.vx *= 0.985 ** k; b.a += 0.09 * k
        c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = Math.max(0, 1 - t / 110); c.fillStyle = b.c; c.beginPath()
        for (let i = 0; i < 8; i++) { const r = i % 2 ? b.r * 0.38 : b.r; c.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r) }
        c.fill(); c.restore()
      }
      if (t < 110) raf = requestAnimationFrame(draw); else c.clearRect(0, 0, W, H)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [go, big])
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 60 }} />
}
