import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ease, type Block, type ThemeName } from './GlassScene'
import { FrameScene, type Job } from './FrameScene'
import type { RowFrame } from './basics'

const S = 0.78, GAP = 1.0

/** An array: a glass tray with a fixed number of places. Also used for the search race. */
export class RowScene extends FrameScene<RowFrame> {
  private blocks = new Map<number, Block>()
  private pads: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []
  private indexes: THREE.Sprite[] = []
  private lenses: THREE.Mesh[] = []
  private size = 0

  constructor(host: HTMLElement, theme: ThemeName) { super(host, theme, { yaw: -0.16, pitch: 0.36 }) }

  private x(i: number) { return (i - (this.size - 1) / 2) * GAP }

  private build(size: number) {
    this.wipe(); this.blocks.clear()
    this.size = size
    const w = size * GAP
    const floor = new THREE.Mesh(new RoundedBoxGeometry(w + 0.24, 0.16, S + 0.44, 6, 0.08), this.glass)
    floor.position.y = -S / 2 - 0.1
    this.world.add(floor)
    // low glass walls make the places
    for (let i = 0; i <= size; i++) {
      const wall = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.42, S + 0.3, 4, 0.033), this.glass)
      wall.position.set(this.x(i) - GAP / 2, -S / 2 + 0.17, 0)
      this.world.add(wall)
    }
    this.pads = Array.from({ length: size }, (_, i) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(GAP - 0.14, S + 0.22), new THREE.MeshBasicMaterial({ color: '#8b6bff', transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false }))
      p.rotation.x = -Math.PI / 2; p.position.set(this.x(i), -S / 2 - 0.012, 0)
      this.world.add(p); return p
    })
    this.indexes = Array.from({ length: size }, (_, i) => {
      const s = this.sprite(this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.24)
      s.material.opacity = 0.7; s.position.set(this.x(i), -S / 2 - 0.42, S / 2 + 0.25)
      this.world.add(s); return s
    })
    this.lenses = [0, 1].map(() => {
      const d = new THREE.Mesh(new RoundedBoxGeometry(GAP + 0.1, S + 0.42, S + 0.44, 8, 0.3), this.glass)
      d.visible = false; d.scale.setScalar(0.001)
      this.world.add(d); return d
    })
    this.target.set(0, 0.22, 0)
    this.extent = { x: w / 2 + 0.35, y: 1.95, z: 0.7 }
  }
  protected themeChanged() { this.indexes?.forEach((s, i) => this.swapText(s, this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.24)) }

  protected plan(f: RowFrame, before: RowFrame | null): Job[] {
    if (this.size !== f.cells.length) { this.build(f.cells.length); before = null }
    const jobs: Job[] = [], keep = new Set<number>(), old = new Map<number, number>()
    before?.cells.forEach((c, i) => c && old.set(c.id, i))
    const put = (id: number, value: number, index: number, x: number, y: number) => {
      keep.add(id)
      let b = this.blocks.get(id)
      if (!b) {
        const fresh = (b = this.makeBlock(value, index, S, S, S))
        fresh.position.set(x, before ? 2.3 : y, 0); fresh.scale.setScalar(0.01)
        this.blocks.set(id, fresh); this.world.add(fresh)
        const wait = before ? 0 : 0.05 * index
        jobs.push((k) => { fresh.scale.setScalar(Math.max(0.01, ease.out(Math.max(0, Math.min(1, (k - wait) / (1 - wait)))))) })
        const c = this.hue(value); fresh.userData.body.color.copy(c); fresh.userData.body.emissive.copy(c)
      }
      b.userData.index = index
      const from = old.get(id), jump = from !== undefined && from !== index
      const far = jump && Math.abs(from - index) > 1
      this.go(jobs, b, x, y, 0, far ? Math.sign(index - from) * 1.15 : 0, jump ? (far ? 0.3 : 0.42) : 0)
      this.paint(jobs, b, f.tone[id] ?? 'plain', this.hue(value))
    }
    f.cells.forEach((c, i) => c && put(c.id, c.value, i, this.x(i), f.tone[c.id] === 'far' ? -0.12 : 0))
    if (f.held) put(f.held.id, f.held.value, -1, this.x(f.held.over), 1.45)
    this.blocks.forEach((b, id) => { if (!keep.has(id)) { this.blocks.delete(id); this.farewell(b) } })
    this.pads.forEach((p, i) => {
      const o0 = p.material.opacity, o = i < f.n ? 0.34 : 0.07
      if (o0 !== o) jobs.push((k) => { p.material.opacity = o0 + (o - o0) * k })
    })
    this.lenses.forEach((d, q) => {
      const i = f.lens[q], on = i !== undefined, from = d.scale.x, to = on ? 1 : 0.001
      if (on && from < 0.1) d.position.set(this.x(i), 0.02, 0)
      if (on) { d.visible = true; this.go(jobs, d, this.x(i), 0.02, 0) }
      if (Math.abs(from - to) > 0.002) jobs.push((k) => { d.scale.setScalar(from + (to - from) * k); if (k === 1 && !on) d.visible = false })
    })
    const level = new Map<number, number>()
    this.tag(jobs, f.marks.filter(([, i]) => i >= -1 && i <= this.size).map(([name, i]) => {
      const n = level.get(i) ?? 0; level.set(i, n + 1)
      return { name, x: this.x(i), y: -S / 2 - 0.8 - n * 0.36, z: S / 2 + 0.3 }
    }))
    return jobs
  }
  protected after(f: RowFrame, before: RowFrame | null) {
    if (f.kind === 'bad' && f.tags[0] === 'full' && f.held) return this.alarm()
    if (!before || f.kind !== 'good') return
    for (const [id, tone] of Object.entries(f.tone)) if (tone === 'done') { const b = this.blocks.get(Number(id)); if (b) this.sparks.burst(b.position.clone().setY(0.4), ['#1fd08a', '#ffffff', '#a8ffe0'], 40, 1.7) }
  }
}
