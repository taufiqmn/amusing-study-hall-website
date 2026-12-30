import * as THREE from 'three'
import { GlassScene, type Block, type ThemeName } from './GlassScene'
import { Sparks } from './sparks'
import type { Tone } from './basics'

export type Job = (k: number) => void
const GOLD = new THREE.Color('#ffb224'), RED = new THREE.Color('#ef4460')
const RAMP = ['#7c4dff', '#5b7cff', '#12b5d6', '#22b889', '#f59e1b', '#ee4f8b'].map((c) => new THREE.Color(c))
const CHIPS: Record<string, [string, string]> = {
  head: ['#04301f', '#4be0a8'], left: ['#04301f', '#4be0a8'], low: ['#04301f', '#4be0a8'], i: ['#ffffff', '#7343ea'], cur: ['#ffffff', '#7343ea'], right: ['#ffffff', '#d63d78'], high: ['#ffffff', '#d63d78'],
  prev: ['#ffffff', '#d63d78'], after: ['#04303a', '#5fdcf5'], mid: ['#3b2500', '#ffc53d'], index: ['#3b2500', '#ffc53d'], fresh: ['#3b2500', '#ffc53d'],
}

/** A scene that is told WHAT to show, not how to get there. Give it any step and every
 *  piece finds its own way, so Play, Back and the slider all use the same code. */
export abstract class FrameScene<F> extends GlassScene {
  protected sparks = new Sparks()
  protected shown: F | null = null
  protected token = 0
  private marks = new Map<string, THREE.Sprite>()
  private lastT = 0
  private seen = true
  private still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private watch: IntersectionObserver

  constructor(host: HTMLElement, theme: ThemeName, view: { yaw: number; pitch: number }) {
    super(host, theme, view)
    this.watch = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.invalidate() })
    this.watch.observe(host)
  }

  /** collect every change for this frame; k runs from 0 to 1 */
  protected abstract plan(f: F, before: F | null): Job[]
  protected after(_f: F, _before: F | null): void | Promise<void> {}
  protected live(_t: number, _dt: number): boolean { return false }

  async show(f: F, ms: number): Promise<void> {
    const mine = ++this.token, before = this.shown
    const jobs = this.plan(f, before)
    this.shown = f
    if (ms <= 0) { jobs.forEach((j) => j(1)); this.invalidate(); return }
    await this.tween(ms, (k) => { if (mine === this.token) jobs.forEach((j) => j(k)) })
    if (mine === this.token) { await this.after(f, before); this.invalidate() }
  }
  protected wipe() { for (const o of [...this.world.children]) this.remove(o); this.marks.clear(); this.shown = null; this.sparks.addTo(this.world) }

  /** glide to a place; over = swing toward the viewer, hop = jump on the way */
  protected go(jobs: Job[], o: THREE.Object3D, x: number, y: number, z: number, over = 0, hop = 0) {
    const a = o.position.clone()
    if (a.distanceToSquared(new THREE.Vector3(x, y, z)) < 1e-7) return
    jobs.push((k) => { const s = Math.sin(k * Math.PI); o.position.set(a.x + (x - a.x) * k, a.y + (y - a.y) * k + s * hop, a.z + (z - a.z) * k + s * over) })
  }
  protected hue(v: number, max = 99) {
    const k = Math.max(0, Math.min(0.999, Math.abs(v) / max)) * (RAMP.length - 1), i = Math.floor(k)
    return RAMP[i].clone().lerp(RAMP[i + 1], k - i)
  }
  protected paint(jobs: Job[], b: Block, tone: Tone, base: THREE.Color) {
    const grey = new THREE.Color(this.theme === 'dark' ? '#4a4470' : '#b9b2d6')
    const c = tone === 'gold' ? GOLD : tone === 'bad' ? RED : tone === 'far' ? base.clone().lerp(grey, 0.8) : base
    const e = tone === 'look' ? 0.6 : tone === 'done' || tone === 'gold' ? 0.42 : tone === 'far' ? 0.05 : 0.2
    const m = b.userData.body, c0 = m.color.clone(), e0 = m.emissiveIntensity
    if (!c0.equals(c) || e0 !== e) jobs.push((k) => { m.color.copy(c0).lerp(c, k); m.emissive.copy(m.color); m.emissiveIntensity = e0 + (e - e0) * k })
  }
  /** little name tags: i, low, cur, head... */
  protected tag(jobs: Job[], wanted: { name: string; x: number; y: number; z: number; down?: boolean }[]) {
    const names = new Set(wanted.map((w) => w.name))
    for (const w of wanted) {
      let s = this.marks.get(w.name)
      if (!s) {
        const [color, bg] = CHIPS[w.name] ?? CHIPS.i
        s = this.sprite(this.text(w.name, { color, bg, size: 60, arrow: w.down ? 'down' : 'up' }), 0.36)
        s.material.opacity = 0
        this.marks.set(w.name, s); this.world.add(s)
      }
      const chip = s
      if (chip.material.opacity < 0.05) chip.position.set(w.x, w.y, w.z)
      this.go(jobs, chip, w.x, w.y, w.z)
      const o = chip.material.opacity
      if (o !== 1) jobs.push((k) => { chip.material.opacity = o + (1 - o) * k })
    }
    this.marks.forEach((s, name) => { const o = s.material.opacity; if (!names.has(name) && o) jobs.push((k) => { s.material.opacity = o * (1 - k) }) })
  }
  /** a block that is no longer part of the picture */
  protected farewell(b: Block) {
    b.userData.index = -1
    const y = b.position.y, color = `#${b.userData.body.color.getHexString()}`
    void this.tween(300, (k) => { b.position.y = y + k * 0.7 }).then(() => this.sparks.burst(b.position.clone(), [color, '#ffffff'], 44, 1.7))
    void this.tween(620, (k) => { b.scale.setScalar(Math.max(0.01, 1 - k)); this.setBlockOpacity(b, 1 - k * 0.6) }).then(() => this.remove(b))
  }

  protected spin(now: number) {
    if (!this.sparks) return false
    const t = now / 1000, dt = Math.min(0.05, Math.max(0, t - this.lastT))
    this.lastT = t
    const busy = this.sparks.step(dt), moving = this.live(t, dt)
    return busy || (moving && !this.still && this.seen && !document.hidden)
  }
  dispose() { this.watch.disconnect(); super.dispose() }
}
