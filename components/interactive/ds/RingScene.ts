import * as THREE from 'three'
import { GlassScene, ease, type Block, type ThemeName } from './GlassScene'
import { Sparks } from './sparks'

const S = 0.84, TAU = Math.PI * 2

/** The circular queue: blocks spiral down onto a turning glass ring. `front` walks on the
 *  inside, `rear` on the outside, and both travel along the curve. A gate stands between
 *  the last index and 0: going through it is the whole trick of this queue. */
export class RingScene extends GlassScene {
  private size = 6
  private blocks: (Block | null)[] = []
  private carried: Block | null = null
  private pads: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []
  private indexes: THREE.Sprite[] = []
  private hands!: Record<'front' | 'rear', { arrow: THREE.Mesh; chip: THREE.Sprite; a: number; at: number }>
  private gate!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  private sum!: THREE.Sprite
  private comet: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []
  private sparks = new Sparks()
  private seen = true
  private still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private watch: IntersectionObserver
  private lastT = 0

  constructor(host: HTMLElement, theme: ThemeName, size: number) {
    super(host, theme, { yaw: 0, pitch: 0.86 })
    this.build(size)
    this.watch = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.invalidate() })
    this.watch.observe(host)
  }

  private get R() { return Math.max(1.9, (this.size * 1.3) / TAU) }
  /** index 0 is at the back, then clockwise */
  private angle(i: number) { return Math.PI / 2 - (i / this.size) * TAU }
  private on(a: number, r = this.R, y = 0) { return new THREE.Vector3(Math.cos(a) * r, y, -Math.sin(a) * r) }

  build(size: number) {
    for (const o of [...this.world.children]) this.remove(o)
    this.size = size
    this.blocks = []; this.carried = null; this.comet = []
    const R = this.R, floor = -S / 2

    const shape = new THREE.Shape().absarc(0, 0, R + 0.62, 0, TAU, false) as THREE.Shape
    shape.holes.push(new THREE.Path().absarc(0, 0, R - 0.62, 0, TAU, true) as THREE.Path)
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 6, curveSegments: 96 }), this.glass)
    plate.rotation.x = -Math.PI / 2
    plate.position.y = floor - 0.29
    this.world.add(plate)
    for (const r of [R - 0.68, R + 0.68]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 128), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, toneMapped: false }))
      rim.rotation.x = Math.PI / 2; rim.position.y = floor - 0.03
      this.world.add(rim)
    }

    // one curved pad for each place, with a gap between neighbours
    this.pads = Array.from({ length: size }, (_, i) => {
      const half = Math.PI / size - 0.055
      const s = new THREE.Shape()
      s.absarc(0, 0, R + 0.5, this.angle(i) - half, this.angle(i) + half, false)
      s.absarc(0, 0, R - 0.5, this.angle(i) + half, this.angle(i) - half, true)
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), new THREE.MeshBasicMaterial({ color: '#8b6bff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))
      m.rotation.x = -Math.PI / 2; m.position.y = floor + 0.005
      this.world.add(m)
      this.tween(420, (k) => { m.material.opacity = 0.2 * k; m.position.y = floor + 0.005 - (1 - k) * (0.25 + i * 0.1) }, ease.out)
      return m
    })
    this.indexes = Array.from({ length: size }, (_, i) => {
      const s = this.sprite(this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.25)
      s.position.copy(this.on(this.angle(i), R + 0.95 + Math.max(0, Math.sin(this.angle(i))) * 0.62, floor))
      s.material.opacity = 0.7
      this.world.add(s)
      return s
    })

    // the gate between the last place and place 0
    const g = this.angle(0) + Math.PI / size
    this.gate = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 12, 60, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffc53d', toneMapped: false, transparent: true, opacity: 0.85 }))
    this.gate.position.copy(this.on(g, R, floor))
    this.gate.rotation.y = g
    this.world.add(this.gate)

    // light that always runs the same way: the direction of the queue
    for (let i = 0; i < 26; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.055 * (1 - i / 30), 10, 8), new THREE.MeshBasicMaterial({ color: '#7fe9ff', transparent: true, opacity: 0.85 * (1 - i / 26) ** 1.5, depthWrite: false, toneMapped: false }))
      this.world.add(c); this.comet.push(c)
    }

    const hand = (which: 'front' | 'rear') => {
      const color = which === 'front' ? '#25c98d' : '#ffb224'
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.34, 28), new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.25, clearcoat: 1 }))
      const chip = this.sprite(this.chip(which, -1), 0.36)
      this.world.add(arrow, chip)
      return { arrow, chip, a: this.angle(0) + Math.PI / size, at: -1 }
    }
    this.hands = { front: hand('front'), rear: hand('rear') }
    this.placeHand('front'); this.placeHand('rear')
    this.sum = this.sprite(this.text(' ', { color: '#fff', size: 60 }), 0.42)
    this.sum.material.opacity = 0
    this.world.add(this.sum)
    this.sparks.addTo(this.world)

    this.target.set(0, 0.05, 0)
    this.extent = { x: R + 1.75, y: R + 1.08, z: 0.4 }
    this.invalidate()
  }

  private chip(which: 'front' | 'rear', i: number) {
    return which === 'front' ? this.text(`front = ${i}`, { color: '#04301f', bg: '#4be0a8', size: 60 }) : this.text(`rear = ${i}`, { color: '#3b2500', bg: '#ffc53d', size: 60 })
  }
  private placeHand(which: 'front' | 'rear') {
    const h = this.hands[which], inside = which === 'front', y = -S / 2 + 0.08
    const r = inside ? this.R - 0.92 : this.R + 0.95 + Math.max(0, Math.sin(h.a)) * 0.6
    h.arrow.position.copy(this.on(h.a, r, y + 0.1))
    h.arrow.rotation.set(0, 0, 0)
    // point at the block: outward for front, inward for rear
    const out = this.on(h.a, 1).normalize().multiplyScalar(inside ? 1 : -1)
    h.arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), out)
    const wide = Math.abs(Math.cos(h.a))
    h.chip.position.copy(this.on(h.a, inside ? Math.max(0.3, r - 0.36 - wide * 0.24) : r + 0.36 + wide * 0.42, y + 0.1))
    h.arrow.visible = h.at >= 0
    h.chip.material.opacity = h.at >= 0 ? 1 : 0.55
    this.indexes.forEach((s, i) => { const near = Object.values(this.hands ?? {}).some((x) => x.at === i && x === this.hands.rear); s.material.opacity = near ? 0 : 0.7 })
  }

  protected themeChanged() { this.indexes?.forEach((s, i) => this.swapText(s, this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.25)) }

  async movePointer(which: 'front' | 'rear', i: number) {
    const h = this.hands[which]
    this.swapText(h.chip, this.chip(which, i), 0.36)
    const wasAt = h.at, from = h.a
    let to = i < 0 ? this.angle(0) + Math.PI / this.size : this.angle(i)
    if (wasAt >= 0 && i >= 0) while (to > from + 1e-6) to -= TAU // always forward, never back
    else if (i >= 0) { h.a = to + 0.6 }
    h.at = i
    const start = h.a, wraps = wasAt === this.size - 1 && i === 0
    if (wraps) this.pass(which, wasAt)
    await this.tween(wraps ? 900 : 560, (k) => { h.a = start + (to - start) * k; this.placeHand(which) })
    h.a = ((to % TAU) + TAU) % TAU
  }

  /** a marker goes from the last index through the gate to 0 */
  private pass(which: string, from: number) {
    this.swapText(this.sum, this.text(`(${from} + 1) % ${this.size} = 0`, { color: '#3b2500', bg: '#ffd766', size: 60 }), 0.44)
    this.sum.position.set(0, 1.35, 0)
    this.sparks.burst(this.gate.position.clone().setY(0.35), ['#ffc53d', '#ffffff', '#ffe9a8'], 90, 2.4)
    void this.tween(2600, (k) => {
      const s = Math.sin(Math.min(1, k * 2.6) * Math.PI)
      this.gate.scale.setScalar(1 + s * 0.28)
      this.gate.material.color.set('#ffc53d').lerp(new THREE.Color('#ffffff'), s)
      this.sum.material.opacity = Math.min(1, k * 8) * Math.min(1, (1 - k) * 5)
      this.sum.position.y = 1.1 + ease.out(Math.min(1, k * 3)) * 0.35
    }, (t) => t)
  }

  private lightPad(i: number, on: boolean) {
    const m = this.pads[i].material, from = m.opacity, to = on ? 0.62 : 0.2, a = m.color.clone(), b = new THREE.Color(on ? '#25c6ea' : '#8b6bff')
    void this.tween(420, (k) => { m.opacity = from + (to - from) * k; m.color.copy(a).lerp(b, k) })
  }

  async carry(value: number) {
    if (this.carried) this.remove(this.carried)
    const b = this.makeBlock(value, -1, S, S, S, 'top')
    this.carried = b
    this.world.add(b)
    await this.tween(460, (k) => { b.position.set(0, 1.5 + (1 - k) * 0.9, 0); b.scale.setScalar(0.3 + 0.7 * k); b.rotation.y = (1 - k) * -3 }, ease.out)
  }

  async enter(i: number) {
    const b = this.carried
    if (!b) return
    this.carried = null
    b.userData.index = i
    this.blocks[i] = b
    // down in a spiral, landing on the pad
    const end = this.angle(i), start = end + Math.PI * 1.5
    await this.tween(1050, (k) => {
      const a = start + (end - start) * k
      b.position.copy(this.on(a, this.R * ease.out(k), 1.5 - 0.55 * k))
      b.rotation.y = Math.sin(k * Math.PI) * 0.9
    }, ease.inOut)
    b.rotation.y = 0
    this.lightPad(i, true)
    const y = b.position.y
    await this.tween(420, (k) => { b.position.y = y * (1 - k) }, ease.bounce)
    this.sparks.burst(this.on(end, this.R, -S / 2 + 0.05), ['#7fe9ff', '#ffffff', '#b79cff'], 34, 1.3)
  }

  async read(i: number) { const b = this.blocks[i]; if (b) await this.glow(b, 600) }

  async leave(i: number) {
    const b = this.blocks[i]
    if (!b) return
    this.blocks[i] = null
    b.userData.index = -1
    this.lightPad(i, false)
    const a = this.angle(i), color = `#${b.userData.body.color.getHexString()}`
    await this.tween(420, (k) => { b.position.y = k * 1.05 }, ease.out)
    this.sparks.burst(b.position.clone(), [color, '#ffffff'], 60, 2)
    await this.tween(760, (k) => {
      b.position.copy(this.on(a - k * 1.1, this.R + k * 1.5, 1.05 + k * 0.9))
      b.rotation.set(k * 2, k * 3, 0); b.scale.setScalar(1 - k * 0.75); this.setBlockOpacity(b, 1 - k)
    }, ease.in)
    this.remove(b)
  }

  async overflow() {
    const b = this.carried
    this.carried = null
    if (!b) { await this.alarm(); return }
    // every block shrugs: no room
    const hop = this.tween(700, (k) => this.blocks.forEach((x, i) => { if (x) x.position.y = Math.max(0, Math.sin(k * Math.PI * 2 - i * 0.5)) * 0.14 * (1 - k) }), (t) => t)
    await this.tween(260, (k) => { b.position.y = 1.5 - k * 0.7 }, ease.in)
    const red = this.alarm()
    await this.tween(760, (k) => { b.position.set(k * 1.2, 0.8 + Math.sin(k * Math.PI) * 0.9 - k * 0.6, k * 1.9); b.rotation.set(k * 2.4, 0, -k * 2); this.setBlockOpacity(b, 1 - k * k) }, ease.out)
    this.remove(b)
    await Promise.all([red, hop])
  }
  async underflow() { await this.alarm() }

  async refuse(i: number) {
    const b = this.blocks[i]
    if (!b) return
    await this.tween(620, (k) => { b.rotation.y = Math.sin(k * 22) * 0.2 * (1 - k); b.position.y = Math.sin(k * Math.PI) * 0.12 }, (t) => t)
    b.rotation.y = 0; b.position.y = 0
  }

  protected spin(now: number) {
    if (!this.comet?.length || !this.sparks) return false
    const t = now / 1000, dt = Math.min(0.05, t - this.lastT)
    this.lastT = t
    const busy = this.sparks.step(dt)
    if (this.still) return busy
    this.comet.forEach((c, i) => c.position.copy(this.on(Math.PI / 2 - t * 0.75 + i * 0.03, this.R + 0.68, -S / 2 - 0.02)))
    this.world.rotation.x = Math.sin(t * 0.6) * 0.02
    this.world.rotation.z = Math.cos(t * 0.5) * 0.02
    return (this.seen && !document.hidden) || busy
  }
  dispose() { this.watch.disconnect(); super.dispose() }
}
