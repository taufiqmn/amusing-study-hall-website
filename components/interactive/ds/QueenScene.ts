import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ease, type ThemeName } from './GlassScene'
import { FrameScene, type Job } from './FrameScene'
import type { QueenFrame } from './extra'

type Tile = THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>
/** A glass chess board. Queens jump in, and jump off again when the computer goes back. */
export class QueenScene extends FrameScene<QueenFrame> {
  private n = 0
  private tiles: Tile[][] = []
  private queens: THREE.Group[] = []
  constructor(host: HTMLElement, theme: ThemeName) { super(host, theme, { yaw: -0.42, pitch: 0.72 }) }
  private xz(r: number, c: number): [number, number] { const o = (this.n - 1) / 2; return [c - o, r - o] }

  private build(n: number) {
    this.wipe(); this.n = n
    const base = new THREE.Mesh(new RoundedBoxGeometry(n + 0.5, 0.24, n + 0.5, 6, 0.12), this.glass)
    base.position.y = -0.2; this.world.add(base)
    this.tiles = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => {
      const color = (r + c) % 2 ? '#7c5cf0' : '#f3eeff', m = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.16, 0.95, 4, 0.06), new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, envMapIntensity: 0.6, emissive: new THREE.Color(color), emissiveIntensity: 0.12 }))
      const [x, z] = this.xz(r, c); m.position.set(x, 0, z); m.userData.color = color; this.world.add(m); return m
    }))
    for (let i = 0; i < n; i++) for (const side of [0, 1]) { const s = this.sprite(this.text(String(i), { color: this.ink, size: 60 }), 0.3), [x, z] = side ? this.xz(n - 0.25, i) : this.xz(i, -1); s.position.set(side ? x : x + 0.25, 0.1, side ? z + 0.2 : z); this.world.add(s) }
    const gold = () => new THREE.MeshPhysicalMaterial({ color: '#ffb52e', emissive: '#ffb52e', emissiveIntensity: 0.22, roughness: 0.2, clearcoat: 1, metalness: 0.25 })
    const shape = [[0, 0], [0.34, 0], [0.34, 0.08], [0.25, 0.14], [0.17, 0.3], [0.13, 0.52], [0.2, 0.6], [0.14, 0.65], [0.27, 0.9], [0.2, 0.86], [0, 0.82]].map(([x, y]) => new THREE.Vector2(x, y))
    this.queens = Array.from({ length: n }, (_, r) => {
      const g = new THREE.Group(), m = gold()
      g.add(new THREE.Mesh(new THREE.LatheGeometry(shape, 40), m))
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), m); b.position.set(Math.cos(a) * 0.255, 0.93, Math.sin(a) * 0.255); g.add(b) }
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), m); ball.position.y = 0.95; g.add(ball)
      g.userData = { m, on: false }; g.visible = false
      const [x, z] = this.xz(r, -1.6); g.position.set(x, 0.08, z); this.world.add(g); return g
    })
    this.target.set(0, 0.2, 0.1); this.extent = { x: n / 2 + 0.5, y: 1.5, z: n / 2 + 0.9 }
  }
  protected plan(f: QueenFrame): Job[] {
    if (this.n !== f.n) this.build(f.n)
    const jobs: Job[] = []
    this.tiles.forEach((row, r) => row.forEach((t, c) => {
      const here = f.look?.[0] === r && f.look[1] === c, on = here ? (f.hit !== null || f.kind === 'bad' ? '#ff4d6d' : '#2fd39a') : f.kind === 'good' && f.q[r] === c ? '#2fd39a' : t.userData.color
      const c0 = t.material.color.clone(), k1 = new THREE.Color(on), e0 = t.material.emissiveIntensity, e1 = on === t.userData.color ? 0.12 : 0.5
      if (!c0.equals(k1) || e0 !== e1) jobs.push((k) => { t.material.color.copy(c0).lerp(k1, k); t.material.emissive.copy(t.material.color); t.material.emissiveIntensity = e0 + (e1 - e0) * k })
    }))
    this.queens.forEach((g, r) => {
      const c = f.q[r], red = f.hit === r, m = g.userData.m as THREE.MeshPhysicalMaterial, c0 = m.color.clone(), k1 = new THREE.Color(red ? '#ff4d6d' : '#ffb52e')
      if (!c0.equals(k1)) jobs.push((k) => { m.color.copy(c0).lerp(k1, k); m.emissive.copy(m.color) })
      if (c !== null) { const [x, z] = this.xz(r, c); if (!g.userData.on) { g.position.set(x, 2.6, z); g.visible = true; g.scale.setScalar(1) } g.userData.on = true; const a = g.position.clone(); jobs.push((k) => { const y = ease.bounce(k); g.position.set(a.x + (x - a.x) * k, a.y + (0.08 - a.y) * y, a.z + (z - a.z) * k); g.scale.setScalar(1) }) }
      else if (g.userData.on) { g.userData.on = false; const a = g.position.clone(); jobs.push((k) => { g.position.y = a.y + k * 1.9; g.scale.setScalar(Math.max(0.01, 1 - k)); if (k >= 1) g.visible = false }) }
    })
    return jobs
  }
  protected async after(f: QueenFrame, before: QueenFrame | null) {
    if (f.kind === 'move' && f.look) { const [x, z] = this.xz(...f.look); this.sparks.burst(new THREE.Vector3(x, 0.5, z), ['#ffd45c', '#ffffff'], 18, 1.1) }
    if (f.tags[0] === 'end' && before?.tags[0] !== 'end') this.queens.forEach((g, i) => setTimeout(() => { this.sparks.burst(g.position.clone().setY(1.2), ['#ffd45c', '#8f6bff', '#2fd3f2'], 40, 2.2); this.invalidate() }, i * 130))
  }
}
