import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Shared 3D stage for the Stack and Queue playgrounds: camera, light, glass,
// labels, tweens and picking. It draws a frame only when something changes,
// so an idle tool costs no battery.

export type ThemeName = 'light' | 'dark'

const GLOW = 0.22
const DOCK = 66

export const BLOCK_COLORS = ['#7c4dff', '#0fb5d8', '#f59e1b', '#ee4f8b', '#22b889', '#5b7cff']

const STAGE = {
  light: { from: '#f7f4ff', to: '#d5cdf6', a: 'rgba(124,77,255,.34)', b: 'rgba(15,181,216,.34)', c: 'rgba(245,158,27,.24)', ink: '#221c46', glass: '#ffffff' },
  dark: { from: '#1c1840', to: '#0a0a1c', a: 'rgba(139,92,246,.50)', b: 'rgba(34,211,238,.32)', c: 'rgba(251,191,36,.14)', ink: '#f2f0ff', glass: '#e6e1ff' },
}

export const ease = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  in: (t: number) => t * t,
  bounce: (t: number) => {
    const n = 7.5625, d = 2.75
    if (t < 1 / d) return n * t * t
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375
    return n * (t -= 2.625 / d) * t + 0.984375
  },
}

type Tween = { start: number; dur: number; fn: (k: number) => void; done: () => void }

export type Block = THREE.Group & { userData: { index: number; value: number; body: THREE.MeshPhysicalMaterial; labels: THREE.MeshBasicMaterial[] } }

export abstract class GlassScene {
  protected scene = new THREE.Scene()
  protected world = new THREE.Group()
  protected target = new THREE.Vector3()
  /** half width and half height that must stay in view */
  protected extent = { x: 2, y: 2, z: 1 }
  protected theme: ThemeName = 'light'
  protected glass: THREE.MeshPhysicalMaterial
  /** px at the bottom covered by the button dock */
  protected dock = DOCK
  protected camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  protected renderer: THREE.WebGLRenderer
  private host: HTMLElement
  private tweens: Tween[] = []
  private frame = 0
  private yaw: number
  private pitch: number
  private readonly home: { yaw: number; pitch: number }
  private resizer: ResizeObserver
  private speed = 1
  private reduced: boolean
  private dead = false
  private env: THREE.Texture
  protected key: THREE.DirectionalLight
  protected fill: THREE.DirectionalLight
  onPick: (index: number) => void = () => {}

  /** clear: no backdrop of its own, the page shows through */
  constructor(host: HTMLElement, theme: ThemeName, view: { yaw: number; pitch: number }, protected readonly clear = false) {
    this.host = host
    this.home = view
    this.yaw = view.yaw
    this.pitch = view.pitch
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // throws when WebGL is missing; the React side then shows the flat view
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: clear, powerPreference: 'low-power' })
    const phone = window.matchMedia('(pointer: coarse)').matches
    const lite = phone && (navigator.hardwareConcurrency || 8) <= 4
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2))
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.toneMappingExposure = 1
    const canvas = this.renderer.domElement
    canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab'
    canvas.setAttribute('aria-hidden', 'true')
    host.appendChild(canvas)

    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
    this.scene.environment = this.env
    this.scene.add(this.world)

    const key = (this.key = new THREE.DirectionalLight('#ffffff', 1.5))
    key.position.set(3, 6, 5)
    const fill = (this.fill = new THREE.DirectionalLight('#8fdcff', 0.7))
    fill.position.set(-5, 2, 3)
    this.scene.add(key, fill)

    // Real refraction on capable devices, a light see-through glass on small phones
    this.glass = lite
      ? new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })
      : new THREE.MeshPhysicalMaterial({ transmission: 1, thickness: 0.22, ior: 1.24, roughness: 0, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.8, iridescenceIOR: 1.3, envMapIntensity: 0.7, depthWrite: false })

    this.setTheme(theme)
    this.bindPointer(canvas)
    this.resizer = new ResizeObserver(() => this.resize())
    this.resizer.observe(host)
  }

  /* ---------- look ---------- */

  setTheme(theme: ThemeName) {
    this.theme = theme
    const s = STAGE[theme]
    this.glass.color.set(s.glass)
    this.scene.environmentIntensity = theme === 'dark' ? 0.55 : 0.85
    if (this.clear) { this.themeChanged(); this.invalidate(); return }
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const g = c.getContext('2d')!
    const base = g.createLinearGradient(0, 0, 0, 512)
    base.addColorStop(0, s.from)
    base.addColorStop(1, s.to)
    g.fillStyle = base
    g.fillRect(0, 0, 512, 512)
    // soft colour pools give the glass something to bend
    for (const [x, y, r, color] of [[110, 170, 250, s.a], [410, 300, 260, s.b], [260, 500, 220, s.c]] as const) {
      const p = g.createRadialGradient(x, y, 0, x, y, r)
      p.addColorStop(0, color)
      p.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'))
      g.fillStyle = p
      g.fillRect(0, 0, 512, 512)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    if (this.scene.background instanceof THREE.Texture) this.scene.background.dispose()
    this.scene.background = tex
    this.themeChanged()
    this.invalidate()
  }
  /** redraw text whose colour depends on the theme */
  protected themeChanged() {}

  protected get ink() { return STAGE[this.theme].ink }

  protected text(label: string, opts: { color: string; size?: number; bg?: string; arrow?: 'left' | 'up' | 'down' }): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    const g = c.getContext('2d')!
    const size = opts.size ?? 72
    const font = `700 ${size}px ui-sans-serif, system-ui, Arial, sans-serif`
    g.font = font
    const w = Math.ceil(g.measureText(label).width)
    const pad = opts.bg ? size * 0.55 : 6
    const tip = opts.arrow ? size * 0.5 : 0
    const sideTip = opts.arrow === 'left' ? tip : 0
    const vTip = opts.arrow === 'up' || opts.arrow === 'down' ? tip : 0
    c.width = w + pad * 2 + sideTip
    c.height = size * (opts.bg ? 1.6 : 1.25) + vTip
    const top = opts.arrow === 'up' ? tip : 0
    const h = c.height - vTip
    if (opts.bg) {
      g.fillStyle = opts.bg
      g.beginPath()
      g.roundRect(sideTip, top, c.width - sideTip, h, h * 0.36)
      g.fill()
      const mx = c.width / 2
      g.beginPath()
      if (opts.arrow === 'left') { g.moveTo(0, h / 2); g.lineTo(tip + 2, h * 0.24); g.lineTo(tip + 2, h * 0.76) }
      if (opts.arrow === 'up') { g.moveTo(mx, 0); g.lineTo(mx - tip * 0.8, tip + 2); g.lineTo(mx + tip * 0.8, tip + 2) }
      if (opts.arrow === 'down') { g.moveTo(mx, c.height); g.lineTo(mx - tip * 0.8, h - 2); g.lineTo(mx + tip * 0.8, h - 2) }
      g.fill()
    }
    g.font = font
    g.fillStyle = opts.color
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(label, sideTip + (c.width - sideTip) / 2, top + h / 2 + size * 0.04)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }

  protected sprite(tex: THREE.CanvasTexture, height: number): THREE.Sprite {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false }))
    this.fitSprite(s, height)
    s.renderOrder = 10
    return s
  }

  protected swapText(s: THREE.Sprite, tex: THREE.CanvasTexture, height: number) {
    const m = s.material
    m.map?.dispose()
    m.map = tex
    this.fitSprite(s, height)
    this.invalidate()
  }

  private fitSprite(s: THREE.Sprite, height: number) {
    const img = s.material.map!.image as HTMLCanvasElement
    s.scale.set((height * img.width) / img.height, height, 1)
  }

  /* ---------- blocks ---------- */

  protected makeBlock(value: number, index: number, w: number, h: number, d: number, face: 'front' | 'top' = 'front'): Block {
    const g = new THREE.Group() as Block
    const color = BLOCK_COLORS[Math.abs(Math.round(value / 10)) % BLOCK_COLORS.length]
    const body = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.55,
      emissive: new THREE.Color(color), emissiveIntensity: GLOW,
    })
    g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(w, h, d) * 0.24), body))
    const labels: THREE.MeshBasicMaterial[] = []
    const place = (max: number, at: (m: THREE.Mesh) => void) => {
      const tex = this.text(String(value), { color: '#ffffff', size: 110 })
      const img = tex.image as HTMLCanvasElement
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })
      const lh = Math.min(max, (w * 0.8 * img.height) / img.width)
      const m = new THREE.Mesh(new THREE.PlaneGeometry((lh * img.width) / img.height, lh), mat)
      m.renderOrder = 5
      at(m)
      labels.push(mat)
      g.add(m)
    }
    if (face === 'front') place(h * 0.74, (m) => m.position.set(0, 0, d / 2 + 0.006))
    else place(d * 0.62, (m) => { m.rotation.x = -Math.PI / 2; m.position.y = h / 2 + 0.006 })
    g.userData = { index, value, body, labels }
    return g
  }

  protected setBlockOpacity(b: Block, body: number, label = body) {
    const m = b.userData.body
    const see = body < 1
    if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true }
    m.opacity = body
    m.depthWrite = !see
    b.userData.labels.forEach((l) => (l.opacity = label))
  }

  protected remove(o: THREE.Object3D) {
    o.removeFromParent()
    o.traverse((n) => {
      const m = n as THREE.Mesh
      m.geometry?.dispose()
      for (const mat of ([] as THREE.Material[]).concat(m.material ?? [])) {
        if (mat === this.glass) continue
        ;(mat as THREE.MeshBasicMaterial).map?.dispose()
        mat.dispose()
      }
    })
  }

  /** light a block up and let it fade back */
  protected glow(b: Block, ms = 700) {
    const m = b.userData.body
    return this.tween(ms, (k) => { m.emissiveIntensity = GLOW + Math.sin(k * Math.PI) * 0.8 }, (t) => t)
  }

  /** the glass blushes red when a rule is broken */
  protected alarm() {
    const base = new THREE.Color(STAGE[this.theme].glass)
    const red = new THREE.Color('#ff5a6a')
    return this.tween(900, (k) => {
      const s = Math.sin(k * Math.PI)
      this.glass.color.copy(base).lerp(red, s)
      this.world.position.x = Math.sin(k * 34) * 0.05 * (1 - k)
    }, (t) => t).then(() => { this.world.position.x = 0; this.glass.color.copy(base); this.invalidate() })
  }

  /* ---------- time ---------- */

  setSpeed(s: number) { this.speed = s }

  protected tween(ms: number, fn: (k: number) => void, e: (t: number) => number = ease.inOut): Promise<void> {
    if (this.dead) return Promise.resolve()
    if (this.reduced) { fn(1); this.invalidate(); return Promise.resolve() }
    return new Promise((done) => {
      this.tweens.push({ start: performance.now(), dur: ms / this.speed, fn: (t) => fn(e(t)), done })
      this.invalidate()
    })
  }

  protected invalidate() {
    if (!this.frame && !this.dead) this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    const live = this.tweens
    this.tweens = []
    for (const t of live) {
      const k = Math.min(1, Math.max(0, (now - t.start) / t.dur))
      t.fn(k)
      if (k < 1) this.tweens.push(t)
      else t.done()
    }
    this.placeCamera()
    this.renderer.render(this.scene, this.camera)
    if (this.tweens.length || this.spin(now)) this.invalidate()
  }
  /** return true to keep drawing, for scenes that move all the time */
  protected spin(now: number): boolean { return now < 0 }
  protected lean(yaw: number, pitch: number) { this.yaw = yaw; this.pitch = pitch }

  /* ---------- camera ---------- */

  private placeCamera() {
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    const { x, y, z } = this.extent
    const w = this.host.clientWidth || 1, h = this.host.clientHeight || 1
    this.camera.setViewOffset(w, h, 0, this.dock / 2, w, h) // centre the scene above the dock
    const dist = Math.max((y / half) * (h / Math.max(80, h - this.dock)), x / (half * this.camera.aspect)) + z
    const cp = Math.cos(this.pitch)
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * cp * dist,
      this.target.y + Math.sin(this.pitch) * dist,
      this.target.z + Math.cos(this.yaw) * cp * dist,
    )
    this.camera.lookAt(this.target)
  }

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    // draw now, not next frame, so a resized canvas never flashes empty
    this.placeCamera()
    this.renderer.render(this.scene, this.camera)
  }

  private bindPointer(el: HTMLCanvasElement) {
    let start: { x: number; y: number; yaw: number; pitch: number; moved: boolean } | null = null
    const ray = new THREE.Raycaster()
    const at = new THREE.Vector2()
    const hit = (e: PointerEvent): Block | null => {
      const r = el.getBoundingClientRect()
      at.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(at, this.camera)
      for (const h of ray.intersectObject(this.world, true)) {
        const b = h.object.parent as Block | null
        if (b?.userData?.body && b.userData.index >= 0) return b
      }
      return null
    }
    el.addEventListener('pointerdown', (e) => {
      start = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch, moved: false }
    })
    el.addEventListener('pointermove', (e) => {
      if (!start) { if (e.pointerType === 'mouse') el.style.cursor = hit(e) ? 'pointer' : 'grab'; return }
      const dx = e.clientX - start.x, dy = e.clientY - start.y
      if (!start.moved && Math.hypot(dx, dy) < 6) return
      if (!start.moved) { start.moved = true; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing' }
      this.yaw = THREE.MathUtils.clamp(start.yaw - dx * 0.008, this.home.yaw - 0.9, this.home.yaw + 0.9)
      this.pitch = THREE.MathUtils.clamp(start.pitch + dy * 0.006, 0.02, 1.25)
      this.invalidate()
    })
    el.addEventListener('pointerup', (e) => {
      if (start && !start.moved) { const b = hit(e); if (b) this.onPick(b.userData.index) }
      start = null
      el.style.cursor = 'grab'
    })
    el.addEventListener('pointercancel', () => { start = null })
  }

  resetView() {
    const { yaw, pitch } = this
    return this.tween(500, (k) => {
      this.yaw = yaw + (this.home.yaw - yaw) * k
      this.pitch = pitch + (this.home.pitch - pitch) * k
    })
  }

  dispose() {
    this.dead = true
    cancelAnimationFrame(this.frame)
    this.tweens.forEach((t) => t.done())
    this.tweens = []
    this.resizer.disconnect()
    this.remove(this.world)
    this.glass.dispose()
    this.env.dispose()
    if (this.scene.background instanceof THREE.Texture) this.scene.background.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss() // a page may only hold a few 3D views, so give this one back
    this.renderer.domElement.remove()
  }
}

/** thin bright line around an opening: light caught by the edge of the glass */
export function rimLine(w: number, h: number, r: number): THREE.Mesh {
  const pts = roundedRect(w, h, r).getPoints(10).map((p) => new THREE.Vector3(p.x, 0, -p.y))
  return new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.1), 160, 0.016, 6, true),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, toneMapped: false }),
  )
}

/** rounded rectangle, optionally with a rounded hole, ready to extrude */
export function roundedRect(w: number, h: number, r: number, wall = 0): THREE.Shape {
  const path = (p: THREE.Path, w: number, h: number, r: number) => {
    const x = -w / 2, y = -h / 2
    p.moveTo(x + r, y)
    p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
    p.lineTo(x + w, y + h - r); p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
    p.lineTo(x + r, y + h); p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
    p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
    return p
  }
  const s = path(new THREE.Shape(), w, h, r) as THREE.Shape
  if (wall) s.holes.push(path(new THREE.Path(), w - wall * 2, h - wall * 2, Math.max(0.02, r - wall)))
  return s
}
