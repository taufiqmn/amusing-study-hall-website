import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ease, type Block, type ThemeName } from './GlassScene'
import { FrameScene, type Job } from './FrameScene'
import { PEGS, type HanoiFrame } from './basics'

const H = 0.36, SPAN = 2.75
const HUES = ['#ee4f8b', '#f59e1b', '#22b889', '#12b5d6', '#5b7cff', '#7c4dff', '#e2553d', '#7fa81f']

/** Three glass towers. Disks rise, fly over in an arc and drop. */
export class HanoiScene extends FrameScene<HanoiFrame> {
  private disks: Block[] = []
  private spots: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []
  private size = 0
  private tall = 2

  constructor(host: HTMLElement, theme: ThemeName) { super(host, theme, { yaw: -0.18, pitch: 0.34 }) }

  private x(p: number) { return (p - 1) * SPAN }
  private y(level: number) { return H / 2 + level * (H + 0.015) }

  private build(size: number) {
    this.wipe()
    this.size = size
    this.tall = size * H + 0.55
    const base = new THREE.Mesh(new RoundedBoxGeometry(SPAN * 3 + 0.1, 0.2, 2.7, 6, 0.1), this.glass)
    base.position.y = -0.11
    this.world.add(base)
    this.spots = PEGS.map((name, p) => {
      const pole = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, this.tall - 0.1, 8, 24), this.glass)
      pole.position.set(this.x(p), this.tall / 2, 0)
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, this.tall - 0.1, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, toneMapped: false }))
      core.position.copy(pole.position)
      const spot = new THREE.Mesh(new THREE.CircleGeometry(1.24, 60), new THREE.MeshBasicMaterial({ color: '#8b6bff', transparent: true, opacity: 0.14, depthWrite: false, toneMapped: false }))
      spot.rotation.x = -Math.PI / 2; spot.position.set(this.x(p), 0.004, 0)
      const label = this.sprite(this.text(name, { color: '#ffffff', bg: '#7343ea', size: 60 }), 0.42)
      label.position.set(this.x(p), -0.42, 1.5)
      this.world.add(pole, core, spot, label)
      return spot
    })
    this.disks = Array.from({ length: size }, (_, i) => {
      const disk = i + 1, r = 0.46 + (0.72 * disk) / size, b = new THREE.Group() as Block, c = new THREE.Color(HUES[i % HUES.length])
      const body = new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 0.2, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.6 })
      const q = 0.12, pts: THREE.Vector2[] = [new THREE.Vector2(0.12, -H / 2)]
      for (let a = 0; a <= 8; a++) { const t = -Math.PI / 2 + (a / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - q + Math.cos(t) * q, -H / 2 + q + Math.sin(t) * q)) }
      for (let a = 0; a <= 8; a++) { const t = (a / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - q + Math.cos(t) * q, H / 2 - q + Math.sin(t) * q)) }
      pts.push(new THREE.Vector2(0.12, H / 2), new THREE.Vector2(0.12, -H / 2))
      b.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 72), body))
      const tex = this.text(String(disk), { color: '#ffffff', size: 110 }), img = tex.image as HTMLCanvasElement
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })
      const label = new THREE.Mesh(new THREE.PlaneGeometry((0.3 * img.width) / img.height, 0.3), mat)
      label.position.z = r + 0.012; label.renderOrder = 5
      b.add(label)
      b.userData = { index: 0, value: disk, body, labels: [mat] }
      b.position.set(this.x(0), this.y(size - disk) + 1.6 + (size - disk) * 0.5, 0)
      this.world.add(b); return b
    })
    this.target.set(0, this.tall / 2 + 0.2, 0)
    this.extent = { x: SPAN * 1.5 + 0.1, y: this.tall / 2 + 0.95, z: 1.3 }
  }

  protected plan(f: HanoiFrame, before: HanoiFrame | null): Job[] {
    if (this.size !== f.size) { this.build(f.size); before = null }
    const jobs: Job[] = [], where = new Map<number, [number, number]>(), top = this.tall + 0.45
    f.pegs.forEach((peg, p) => peg.forEach((d, level) => where.set(d, [p, this.y(level)])))
    if (f.hand) where.set(f.hand.disk, [f.hand.peg, top])
    this.disks.forEach((b) => {
      const [p, y] = where.get(b.userData.value)!, a = b.position.clone(), x = this.x(p)
      b.userData.index = p // a click on a disk means its peg
      if (Math.abs(a.x - x) < 0.01) { this.go(jobs, b, x, y, 0); return }
      // up, over, down
      jobs.push((k) => {
        const up = ease.out(Math.min(1, k / 0.3)), over = ease.inOut(Math.max(0, Math.min(1, (k - 0.22) / 0.5))), down = ease.bounce(Math.max(0, Math.min(1, (k - 0.66) / 0.34)))
        const high = top + Math.sin(over * Math.PI) * 0.35
        b.position.set(a.x + (x - a.x) * over, k < 0.66 ? a.y + (high - a.y) * up : high + (y - high) * down, 0)
        b.rotation.z = Math.sin(over * Math.PI) * Math.sign(a.x - x) * 0.16
      })
    })
    this.spots.forEach((s, p) => {
      const on = f.route ? (p === f.route[0] ? '#ffc53d' : p === f.route[1] ? '#1fd08a' : '') : f.hand?.peg === p ? '#ffc53d' : ''
      const c0 = s.material.color.clone(), c = new THREE.Color(on || '#8b6bff'), o0 = s.material.opacity, o = on ? 0.55 : 0.14
      if (o0 !== o || !c0.equals(c)) jobs.push((k) => { s.material.color.copy(c0).lerp(c, k); s.material.opacity = o0 + (o - o0) * k })
    })
    return jobs
  }
  protected async after(f: HanoiFrame, before: HanoiFrame | null) {
    if (f.kind === 'bad') { await this.alarm(); return }
    if (!before) return
    if (f.route && f.moves > before.moves) { const p = f.route[1]; this.sparks.burst(new THREE.Vector3(this.x(p), this.y(f.pegs[p].length - 1), 0.6), ['#ffffff', HUES[(f.pegs[p].at(-1)! - 1) % 6]], 20, 1.2) }
    if (f.tags[0] === 'end' && f.pegs[2].length === f.size && before.tags[0] !== 'end') {
      const mine = this.token
      for (let i = 0; i < 4; i++) setTimeout(() => { if (mine === this.token) { this.sparks.burst(new THREE.Vector3(this.x(2) + (i % 2 ? 0.5 : -0.5), this.tall, 0.3), [HUES[i], HUES[i + 2], '#ffffff'], 70, 2.8); this.invalidate() } }, i * 180)
      await this.tween(900, (k) => { if (mine === this.token) this.disks.forEach((b, i) => { b.rotation.y = ease.inOut(k) * Math.PI * 2; b.scale.setScalar(1 + Math.sin(Math.max(0, Math.min(1, k * 1.6 - i * 0.1)) * Math.PI) * 0.1) }) }, (t) => t)
      this.disks.forEach((b) => { b.rotation.y = 0; b.scale.setScalar(1) })
    }
  }
}
