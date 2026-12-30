'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import styles from './Liquid.module.css'

// LIQUID GLASS
// <LiquidLayer/> is an empty sheet of glass. Put it first inside a rounded,
// position:relative box. Near the rim it bends whatever is behind it, like a lens.
//
// Only Chromium (Chrome, Edge, Android) can bend a live background. Safari, iPhone and
// Firefox get clear frosted glass with the same bright rim.

type Kind = 'bar' | 'drop' | 'button' | 'card'
const FEEL: Record<Kind, { rim: number; power: number; blur: number; fringe: number }> = {
  bar: { rim: 22, power: 1.5, blur: 4.5, fringe: 0.06 },
  drop: { rim: 12, power: 1.25, blur: 0.3, fringe: 0.04 },
  button: { rim: 20, power: 1.6, blur: 1.4, fringe: 0.08 },
  card: { rim: 34, power: 1.6, blur: 3, fringe: 0.08 },
}

const maps = new Map<string, string>()
let nextId = 0

/** Each pixel says how far to look sideways: red for x, green for y, grey for "straight through". */
function lensMap(w: number, h: number, r: number, rim: number): string {
  const key = `${w},${h},${r},${rim}`
  const had = maps.get(key)
  if (had) return had
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')!
  const im = g.createImageData(w, h), d = im.data
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2
    const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r)
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy)
    const depth = r - len - Math.min(Math.max(qx, qy), 0) // distance in from the edge
    let nx = 0, ny = 0
    if (len > 0) { nx = (ox / len) * Math.sign(px); ny = (oy / len) * Math.sign(py) }
    else if (qx > qy) nx = Math.sign(px)
    else ny = Math.sign(py)
    const bend = (1 - Math.max(0, Math.min(1, depth / rim))) ** 2
    const i = (y * w + x) * 4
    d[i] = 128 - nx * bend * 127; d[i + 1] = 128 - ny * bend * 127; d[i + 2] = 128; d[i + 3] = 255
  }
  g.putImageData(im, 0, 0)
  const url = c.toDataURL()
  if (maps.size > 80) maps.clear()
  maps.set(key, url)
  return url
}

function filters(): SVGDefsElement {
  const old = document.getElementById('liquid-defs')
  if (old) return old as unknown as SVGDefsElement
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true')
  svg.style.position = 'absolute'
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
  defs.id = 'liquid-defs'
  svg.append(defs)
  document.body.append(svg)
  return defs
}

/** phones and older laptops keep the bending on small parts only */
export function canBend(kind: Kind = 'bar') {
  const ua = navigator.userAgent
  if (!/Chrom(e|ium)\//.test(ua) || /iPhone|iPad/.test(ua)) return false
  if (kind !== 'card') return true
  return (navigator.hardwareConcurrency || 4) >= 8 && window.matchMedia('(pointer: fine)').matches
}

export function LiquidLayer({ kind = 'bar', className = '' }: { kind?: Kind; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !canBend(kind)) return
    const id = `liquid-${++nextId}`
    const defs = filters()
    const { rim: wide, power, blur, fringe } = FEEL[kind]
    const shape = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight)
      document.getElementById(id)?.remove()
      if (w < 8 || h < 8 || w * h > 900_000) { el.style.removeProperty('backdrop-filter'); return }
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2)
      const rim = Math.max(4, Math.round(Math.min(wide, h / 2, Math.max(r, 12)))), k = rim * power
      const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
      const at = { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }
      for (const [a, b] of Object.entries(at)) f.setAttribute(a, String(b))
      const one = (n: string, s: number, m: string) => `<feDisplacementMap in="b" in2="m" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${m}" result="${n}"/>`
      // red, green and blue bend by slightly different amounts: the thin rainbow at the rim
      f.innerHTML = `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${lensMap(w, h, r, rim)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
        + one('r', k * (1 + fringe), '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0') + one('g', k, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0') + one('u', k * (1 - fringe), '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0')
        + '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="u" mode="screen"/>'
      defs.append(f)
      el.style.setProperty('backdrop-filter', `url(#${id}) saturate(1.35)`)
    }
    let timer = 0
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(shape, 60) })
    ro.observe(el)
    return () => { ro.disconnect(); clearTimeout(timer); document.getElementById(id)?.remove() }
  }, [kind])
  return <span ref={ref} aria-hidden="true" className={`${styles.layer} ${styles[kind]} ${className}`} />
}

/** A row of links or buttons with a drop of glass that slides to the active one.
 *  Mark each item with data-tab. You can also drag the drop. */
export function LiquidTabs({ active, children, className = '', label, as: Tag = 'div' }: {
  active: number; children: ReactNode; className?: string; label: string; as?: 'div' | 'nav'
}) {
  const box = useRef<HTMLElement>(null)
  const drop = useRef<HTMLSpanElement>(null)
  const aim = useRef<(jump?: boolean) => void>(() => {})
  const index = useRef(active)

  useEffect(() => { index.current = active; aim.current() }, [active])

  useEffect(() => {
    const el = box.current, d = drop.current
    if (!el || !d) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const items = () => [...el.querySelectorAll<HTMLElement>('[data-tab]')].filter((n) => n.offsetWidth)
    let x = 0, v = 0, target = 0, w = 0, tw = 0, grow = 0, raf = 0, shown = false, out = false
    let drag: { x: number; moved: boolean } | null = null

    const put = () => {
      const s = Math.min(0.42, Math.abs(v) / 44)
      d.style.width = `${w}px`
      d.style.transform = `translateX(${x}px) scale(${1 + s + grow * 0.1}, ${1 - s * 0.4 + grow * 0.14})`
    }
    const step = () => {
      raf = 0
      v = (v + (target - x) * 0.12) * 0.74; x += v; w += (tw - w) * 0.24; grow += ((drag ? 1 : 0) - grow) * 0.2
      if (calm) { x = target; w = tw; v = 0; grow = 0 }
      put()
      if (Math.abs(v) > 0.05 || Math.abs(target - x) > 0.2 || Math.abs(tw - w) > 0.3 || Math.abs(grow) > 0.01) raf = requestAnimationFrame(step)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(step) }
    aim.current = (jump) => {
      const it = [...el.querySelectorAll<HTMLElement>('[data-tab]')][index.current]
      d.style.opacity = it?.offsetWidth ? '1' : '0'
      if (!it?.offsetWidth) { out = true; return }
      target = it.offsetLeft; tw = it.offsetWidth
      if (out && shown && !jump) { x = target; w = tw; v = 0; grow = -6.5; out = false; kick(); return } // it was away: grow like a drop
      out = false
      if (jump || !shown) { shown = true; x = target; w = tw; v = 0; put() } else kick()
    }
    const down = (e: PointerEvent) => { drag = { x: e.clientX, moved: false } }
    const move = (e: PointerEvent) => {
      if (!drag) return
      if (Math.abs(e.clientX - drag.x) > 8) drag.moved = true
      if (!drag.moved) return
      const r = el.getBoundingClientRect()
      target = Math.max(4, Math.min(r.width - w - 4, e.clientX - r.left - w / 2)); kick()
    }
    const up = (e: PointerEvent) => {
      if (!drag) return
      const { moved } = drag
      drag = null
      if (!moved) { kick(); return }
      let best: HTMLElement | null = null, bd = Infinity
      for (const it of items()) { const r = it.getBoundingClientRect(), m = Math.abs(e.clientX - r.left - r.width / 2); if (m < bd) { bd = m; best = it } }
      aim.current()
      // a drag that ends over a tab also fires a normal click there, so only help when it does not
      if (best && !best.contains(document.elementFromPoint(e.clientX, e.clientY))) best.click()
    }
    const cancel = () => { drag = null; aim.current() }
    const ro = new ResizeObserver(() => aim.current(true))
    ro.observe(el)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    aim.current(true)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel)
    }
  }, [])

  return (
    <Tag ref={box as never} className={`${styles.tabs} ${className}`} aria-label={label} role={Tag === 'div' ? 'group' : undefined}>
      <LiquidLayer kind="bar" />
      {children}
      <span ref={drop} className={styles.slider} aria-hidden="true"><LiquidLayer kind="drop" /></span>
    </Tag>
  )
}
