import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { GlassScene, ease, type Block, type ThemeName } from './GlassScene'
import { Sparks } from './sparks'
import type { Algo, Frame, Tone } from './sorts'

const W = 0.72, GAP = 0.94
const RAMP = ['#7c4dff', '#5b7cff', '#12b5d6', '#22b889', '#f59e1b', '#ee4f8b'].map((c) => new THREE.Color(c))
const GOLD = new THREE.Color('#ffb224')
const CHIP: Record<string, [string, string]> = { min: ['#3b2500', '#ffc53d'], pivot: ['#3b2500', '#ffc53d'], p: ['#04301f', '#4be0a8'], i: ['#04301f', '#4be0a8'], j: ['#ffffff', '#7343ea'], mid: ['#ffffff', '#d63d78'] }

/** Numbers as columns: small is violet, big is pink, so a sorted row is a rainbow.
 *  Drops of glass cover the columns being compared. Give it any frame and it finds its
 *  own way there, so Back and the slider work as well as Play. */
export class SortScene extends GlassScene {
  private blocks: Block[] = []
  private tall: number[] = []
  private pads: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []
  private indexes: THREE.Sprite[] = []
  private drops: THREE.Mesh[] = []
  private marks = new Map<string, THREE.Sprite>()
  private shelf!: THREE.Mesh
  private upper!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  private sparks = new Sparks()
  private n = 0
  private lift = 2
  private token = 0
  private lastT = 0
  private shown: Frame | null = null

  constructor(host: HTMLElement, theme: ThemeName) { super(host, theme, { yaw: -0.2, pitch: 0.24 }) }

  private x(slot: number, room: number[]) {
    const total = (this.n - 1) * GAP + (room[this.n - 1] || 0)
    return slot * GAP + (room[Math.max(0, Math.min(this.n - 1, slot))] || 0) - total / 2
  }
  private hue(v: number) {
    const k = Math.max(0, Math.min(0.999, v / 99)) * (RAMP.length - 1), i = Math.floor(k)
    return RAMP[i].clone().lerp(RAMP[i + 1], k - i)
  }

  load(nums: number[], algo: Algo, first: Frame) {
    this.token++
    for (const o of [...this.world.children]) this.remove(o)
    this.marks.clear()
    const n = (this.n = nums.length)
    const merge = algo === 'merge', scale = merge ? 1.05 : 1.95
    this.lift = merge ? 2.0 : algo === 'insertion' ? 0.75 : 0
    const width = n * GAP + (merge ? 0.5 * Math.ceil(Math.log2(n)) : 0)

    this.shelf = new THREE.Mesh(new RoundedBoxGeometry(width + 0.4, 0.16, W + 0.5, 6, 0.08), this.glass)
    this.shelf.position.y = -0.1
    this.world.add(this.shelf)
    this.upper = new THREE.Mesh(new RoundedBoxGeometry(width + 0.2, 0.05, W + 0.24, 4, 0.025), new THREE.MeshBasicMaterial({ color: '#b79cff', transparent: true, opacity: 0, depthWrite: false }))
    this.upper.position.y = this.lift - 0.04
    this.world.add(this.upper)

    this.pads = nums.map(() => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.08, W + 0.2), new THREE.MeshBasicMaterial({ color: '#8b6bff', transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false }))
      p.rotation.x = -Math.PI / 2; p.position.y = 0.0
      this.world.add(p); return p
    })
    this.indexes = nums.map((_, i) => {
      const s = this.sprite(this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.22)
      s.material.opacity = 0.65
      this.world.add(s); return s
    })
    this.tall = nums.map((v) => 0.46 + (Math.max(0, v) / 99) * scale)
    this.blocks = nums.map((v, id) => {
      const b = this.makeBlock(v, id, W, this.tall[id], W)
      const c = this.hue(v)
      b.userData.body.color.copy(c); b.userData.body.emissive.copy(c)
      this.world.add(b); return b
    })
    const top = Math.max(...this.tall)
    this.drops = [0, 1].map(() => {
      const d = new THREE.Mesh(new RoundedBoxGeometry(GAP + 0.02, top + 0.42, W + 0.42, 8, 0.3), this.glass)
      d.scale.setScalar(0.001); d.visible = false; d.position.set(0, top / 2 + 0.08, 0)
      this.world.add(d); return d
    })
    this.sparks.addTo(this.world)
    const high = merge ? this.lift + top : top + (this.lift ? this.lift * 0.9 : 0.25)
    this.target.set(0, high / 2 - 0.22, 0)
    this.extent = { x: width / 2 + 0.55, y: high / 2 + 0.72, z: 0.7 }
    this.shown = null
    void this.show(first, 0)
    // the columns rise one after another
    this.blocks.forEach((b, i) => { const y = b.position.y; void this.tween(480 + i * 70, (k) => { b.scale.y = Math.max(0.02, k); b.position.y = y * k }, ease.out).then(() => { b.scale.y = 1 }) })
  }

  protected themeChanged() { this.indexes?.forEach((s, i) => this.swapText(s, this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.22)) }

  private mark(name: string) {
    let s = this.marks.get(name)
    if (!s) {
      const [color, bg] = CHIP[name] ?? CHIP.j
      s = this.sprite(this.text(name, { color, bg, size: 60, arrow: 'up' }), 0.36)
      s.material.opacity = 0; s.userData.fresh = true
      this.marks.set(name, s); this.world.add(s)
    }
    return s
  }

  private look(b: Block, tone: Tone) {
    const base = this.hue(b.userData.value)
    const grey = new THREE.Color(this.theme === 'dark' ? '#4a4470' : '#b9b2d6')
    if (tone === 'gold') return { c: GOLD.clone(), e: 0.42 }
    if (tone === 'far') return { c: base.lerp(grey, 0.78), e: 0.05 }
    return { c: base, e: tone === 'look' ? 0.55 : tone === 'done' ? 0.34 : 0.2 }
  }

  /** move everything to where this frame wants it */
  async show(f: Frame, ms: number): Promise<void> {
    const mine = ++this.token
    const before = this.shown
    this.shown = f
    const jobs: ((k: number, raw: number) => void)[] = []
    const go = (o: THREE.Object3D, x: number, y: number, z: number, over = 0, hop = 0) => {
      const a = o.position.clone()
      if (a.distanceToSquared(new THREE.Vector3(x, y, z)) < 1e-7) return
      jobs.push((k) => { const s = Math.sin(k * Math.PI); o.position.set(a.x + (x - a.x) * k, a.y + (y - a.y) * k + s * hop, a.z + (z - a.z) * k + s * over) })
    }
    this.blocks.forEach((b, id) => {
      const x = this.x(f.slot[id], f.room), up = f.up[id]
      const y = this.tall[id] / 2 + (up === 2 ? this.lift : up === 1 ? this.lift : 0)
      const dx = x - b.position.x, far = Math.min(1.5, 0.75 + Math.abs(dx) * 0.12)
      const changed = before && before.slot[id] !== f.slot[id] && !up && !(before.up[id])
      const swapping = changed && f.tags[0] !== 'shift'
      // two columns that trade places pass in front of and behind each other
      go(b, x, y, 0, swapping ? Math.sign(dx) * far : 0, swapping ? 0.22 : up === 2 && before?.up[id] !== 2 ? 0.25 : 0)
      const { c, e } = this.look(b, f.tone[id]), m = b.userData.body, c0 = m.color.clone(), e0 = m.emissiveIntensity
      if (!c0.equals(c) || e0 !== e) jobs.push((k) => { m.color.copy(c0).lerp(c, k); m.emissive.copy(m.color); m.emissiveIntensity = e0 + (e - e0) * k })
    })
    const done = f.tone.map((t, id) => (t === 'done' ? f.slot[id] : -1))
    this.pads.forEach((p, i) => {
      const x = this.x(i, f.room), on = done.includes(i), c0 = p.material.color.clone(), c = new THREE.Color(on ? '#1fd08a' : '#8b6bff'), o0 = p.material.opacity, o = on ? 0.62 : 0.2
      go(p, x, 0, 0); go(this.indexes[i], x, -0.42, W / 2 + 0.25)
      if (o0 !== o) jobs.push((k) => { p.material.color.copy(c0).lerp(c, k); p.material.opacity = o0 + (o - o0) * k })
    })
    // the drops of glass
    this.drops.forEach((d, q) => {
      const s = f.lens[q]
      const x = s === undefined ? d.position.x : this.x(s, f.room), from = d.scale.x, to = s === undefined ? 0.001 : 1
      if (to === 1 && from < 0.1) d.position.x = x
      if (to === 1) d.visible = true
      go(d, x, d.position.y, 0)
      if (Math.abs(from - to) > 0.002) jobs.push((k) => { const w = from + (to - from) * k; d.scale.set(w, w, w); if (k === 1 && to < 0.1) d.visible = false })
      else if (to === 1) { const x0 = d.position.x; const s0 = Math.min(0.35, Math.abs(x - x0) * 0.3); jobs.push((k) => { const z = Math.sin(k * Math.PI) * s0; d.scale.set(1 + z, 1 - z * 0.45, 1 - z * 0.3) }) }
    })
    // i, j, min, pivot
    const stack = new Map<number, number>()
    const wanted = new Set(f.marks.map((m) => m[0]))
    for (const [name, s] of f.marks) {
      const m = this.mark(name), level = stack.get(s) ?? 0
      stack.set(s, level + 1)
      const x = this.x(0, f.room) + (this.x(Math.max(0, Math.min(this.n - 1, s)), f.room) - this.x(0, f.room)) + (s < 0 ? s * GAP : s >= this.n ? (s - this.n + 1) * GAP : 0)
      if (m.userData.fresh || m.material.opacity < 0.05) { m.position.set(x, -0.78, W / 2 + 0.3); m.userData.fresh = false }
      go(m, x + (level ? 0.0 : 0), -0.78 - level * 0.34, W / 2 + 0.3)
      const o0 = m.material.opacity; if (o0 !== 1) jobs.push((k) => { m.material.opacity = o0 + (1 - o0) * k })
    }
    this.marks.forEach((m, name) => { const o0 = m.material.opacity; if (!wanted.has(name) && o0) jobs.push((k) => { m.material.opacity = o0 * (1 - k) }) })
    const u0 = this.upper.material.opacity, u1 = f.up.includes(2) ? 0.32 : 0
    if (u0 !== u1) jobs.push((k) => { this.upper.material.opacity = u0 + (u1 - u0) * k })

    const fresh = done.filter((s) => s >= 0 && !(before?.tone.some((t, id) => t === 'done' && before.slot[id] === s)))
    if (ms <= 0) { jobs.forEach((j) => j(1, 1)); this.invalidate(); return }
    await this.tween(ms, (k) => { if (mine === this.token) jobs.forEach((j) => j(k, k)) })
    if (mine !== this.token) return
    if (f.tags[0] === 'done') { await this.party(mine); return }
    if (fresh.length <= 2) fresh.forEach((s) => this.sparks.burst(new THREE.Vector3(this.x(s, f.room), 0.1, W / 2), ['#1fd08a', '#ffffff', '#a8ffe0'], 26, 1.3))
    this.invalidate()
  }

  private async party(mine: number) {
    const order = [...this.blocks].sort((a, b) => a.position.x - b.position.x)
    order.forEach((b, i) => setTimeout(() => { if (mine === this.token) { this.sparks.burst(b.position.clone().setY(this.tall[b.userData.index] + 0.1), [`#${b.userData.body.color.getHexString()}`, '#ffffff'], 26, 1.9); this.invalidate() } }, i * 90))
    const y = order.map((b) => b.position.y)
    await this.tween(1400, (k) => { if (mine === this.token) order.forEach((b, i) => { const q = Math.max(0, Math.min(1, k * 2.2 - i * (1.2 / order.length))); b.position.y = y[i] + Math.sin(q * Math.PI) * 0.42; b.rotation.y = ease.inOut(q) * Math.PI * 2 }) }, (t) => t)
    order.forEach((b) => { b.rotation.y = 0 })
  }

  protected spin(now: number) {
    if (!this.sparks) return false
    const t = now / 1000, dt = Math.min(0.05, t - this.lastT)
    this.lastT = t
    return this.sparks.step(dt)
  }
}
