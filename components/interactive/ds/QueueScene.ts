import * as THREE from 'three'
import { GlassScene, ease, rimLine, roundedRect, type Block, type ThemeName } from './GlassScene'

const S = 0.86, GAP = 1.0, WALL = 0.08

/** Straight mode: a glass tube, in at the right and out at the left.
 *  Ring mode: a glass ring, blocks land on a slot and rise off it. */
export class QueueScene extends GlassScene {
  private size = 6
  private ring = false
  private blocks: (Block | null)[] = []
  private carried: Block | null = null
  private indexes: THREE.Sprite[] = []
  private front!: THREE.Sprite
  private rear!: THREE.Sprite

  constructor(host: HTMLElement, theme: ThemeName, size: number, ring: boolean) {
    super(host, theme, ring ? { yaw: 0, pitch: 1.0 } : { yaw: -0.3, pitch: 0.36 })
    this.build(size, ring, [], -1, -1)
  }

  private get radius() { return Math.max(1.35, (this.size * 1.26) / (Math.PI * 2)) }
  private angle(i: number) { return Math.PI / 2 - (i / this.size) * Math.PI * 2 }
  private at(i: number, r = this.radius): THREE.Vector3 {
    if (this.ring) { const a = this.angle(i); return new THREE.Vector3(Math.cos(a) * r, 0, -Math.sin(a) * r) }
    return new THREE.Vector3((i - (this.size - 1) / 2) * GAP, 0, 0)
  }

  build(size: number, ring: boolean, slots: (number | null)[], front: number, rear: number) {
    for (const o of [...this.world.children]) this.remove(o)
    this.size = size
    this.ring = ring
    this.blocks = []
    this.carried = null

    if (ring) {
      const R = this.radius
      const shape = new THREE.Shape().absarc(0, 0, R + 0.62, 0, Math.PI * 2, false) as THREE.Shape
      shape.holes.push(new THREE.Path().absarc(0, 0, R - 0.62, 0, Math.PI * 2, true) as THREE.Path)
      const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 64 }), this.glass)
      plate.rotation.x = -Math.PI / 2
      plate.position.y = -S / 2 - 0.26
      this.world.add(plate)
      for (const r of [R - 0.66, R + 0.66]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 6, 96), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, toneMapped: false }))
        rim.rotation.x = Math.PI / 2
        rim.position.y = -S / 2 - 0.03
        this.world.add(rim)
      }
      this.target.set(0, 0.1, 0)
      this.extent = { x: R + 2.3, y: R + 1.4, z: 0.4 }
    } else {
      const len = size * GAP + 0.1
      const tube = new THREE.Mesh(
        new THREE.ExtrudeGeometry(roundedRect(S + 0.42, S + 0.42, 0.3, WALL), { depth: len, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 10 }),
        this.glass,
      )
      tube.rotation.y = Math.PI / 2
      tube.position.x = -len / 2
      this.world.add(tube)
      for (const end of [-1, 1]) {
        const rim = rimLine(S + 0.4, S + 0.4, 0.29)
        rim.rotation.z = Math.PI / 2
        rim.position.x = end * (len / 2 + 0.05)
        this.world.add(rim)
      }
      this.target.set(0, 0, 0)
      this.extent = { x: len / 2 + 0.95, y: 1.75, z: 1 }
    }

    // empty slots are marked by a thin tile so every index has a visible place
    for (let i = 0; i < size; i++) {
      const tile = new THREE.Mesh(
        new THREE.PlaneGeometry(S * 0.8, S * 0.8),
        new THREE.MeshBasicMaterial({ color: '#8b6bff', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
      )
      tile.rotation.x = -Math.PI / 2
      tile.position.copy(this.at(i)).setY(-S / 2)
      if (ring) tile.rotation.z = this.angle(i) + Math.PI / 2
      this.world.add(tile)
    }

    this.indexes = Array.from({ length: size }, (_, i) => {
      const s = this.sprite(this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.23)
      if (ring) s.position.copy(this.at(i, this.radius + 0.95 + Math.max(0, Math.sin(this.angle(i))) * 0.2)).setY(-S / 2)
      else s.position.copy(this.at(i)).add(new THREE.Vector3(0, -0.86, 0.5))
      s.material.opacity = 0.62
      this.world.add(s)
      return s
    })

    this.front = this.sprite(this.chip('front', front), 0.42)
    this.rear = this.sprite(this.chip('rear', rear), 0.42)
    this.front.position.copy(this.chipAt('front', front))
    this.rear.position.copy(this.chipAt('rear', rear))
    this.world.add(this.front, this.rear)

    slots.forEach((v, i) => {
      if (v === null) return
      const b = this.makeBlock(v, i, S, S, S, this.ring ? 'top' : 'front')
      b.position.copy(this.at(i))
      this.world.add(b)
      this.blocks[i] = b
    })
    this.invalidate()
  }

  private chip(which: 'front' | 'rear', i: number) {
    return which === 'front'
      ? this.text(`front = ${i}`, { color: '#04301f', bg: '#4be0a8', size: 60, arrow: this.ring ? undefined : 'up' })
      : this.text(`rear = ${i}`, { color: '#3b2500', bg: '#ffc53d', size: 60, arrow: this.ring ? undefined : 'down' })
  }

  private chipAt(which: 'front' | 'rear', i: number) {
    if (this.ring) {
      if (i < 0) return new THREE.Vector3(0, -S / 2, which === 'front' ? 0.27 : -0.27)
      // just outside the ring; the two are offset so they stay readable on one slot
      { const x = Math.cos(this.angle(i)); return this.at(i, this.radius + 1.5 + Math.abs(x) * 0.5).add(new THREE.Vector3(0, -S / 2, which === 'front' ? 0.2 : -0.24)) }
    }
    const x = i < 0 ? this.at(0).x - GAP * 0.75 : this.at(i).x
    return new THREE.Vector3(x, which === 'front' ? -1.32 : 1.02, 0.4)
  }

  // the base class calls this once before `indexes` exists, hence the ?.
  protected themeChanged() {
    this.indexes?.forEach((s, i) => this.swapText(s, this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.23))
  }

  async movePointer(which: 'front' | 'rear', i: number) {
    const s = this[which]
    const from = s.position.clone(), to = this.chipAt(which, i)
    this.swapText(s, this.chip(which, i), 0.42)
    await this.tween(440, (k) => s.position.lerpVectors(from, to, k))
  }

  private get gate() { return this.ring ? new THREE.Vector3(0, 1.5, 0) : new THREE.Vector3((this.size / 2) * GAP + 0.75, 0, 0) }

  async carry(value: number) {
    if (this.carried) this.remove(this.carried)
    const b = this.makeBlock(value, -1, S, S, S, this.ring ? 'top' : 'front')
    this.carried = b
    this.world.add(b)
    const g = this.gate
    this.setBlockOpacity(b, 0)
    await this.tween(360, (k) => { b.position.set(g.x + (this.ring ? 0 : (1 - k) * 0.5), g.y + (this.ring ? (1 - k) * 0.5 : 0), g.z); this.setBlockOpacity(b, k) }, ease.out)
    this.setBlockOpacity(b, 1)
  }

  async enter(i: number) {
    const b = this.carried
    if (!b) return
    this.carried = null
    b.userData.index = i
    this.blocks[i] = b
    const from = b.position.clone(), to = this.at(i)
    if (this.ring) {
      const above = to.clone().setY(1.25)
      await this.tween(420, (k) => b.position.lerpVectors(from, above, k))
      await this.tween(560, (k) => b.position.lerpVectors(above, to, k), ease.bounce)
    } else {
      await this.tween(380 + Math.abs(from.x - to.x) * 110, (k) => b.position.lerpVectors(from, to, k), ease.out)
    }
  }

  async read(i: number) { const b = this.blocks[i]; if (b) await this.glow(b, 600) }

  async leave(i: number) {
    const b = this.blocks[i]
    if (!b) return
    this.blocks[i] = null
    b.userData.index = -1
    const from = b.position.clone()
    if (this.ring) {
      const up = from.clone().setY(1.3)
      await this.tween(460, (k) => b.position.lerpVectors(from, up, k))
      await this.tween(420, (k) => { b.position.set(up.x * (1 - k), up.y + k * 0.6, up.z * (1 - k)); this.setBlockOpacity(b, 1 - k) }, ease.in)
    } else {
      const out = new THREE.Vector3(-(this.size / 2) * GAP - 0.75, 0, 0)
      await this.tween(380 + Math.abs(from.x - out.x) * 110, (k) => b.position.lerpVectors(from, out, k))
      await this.tween(320, (k) => { b.position.x = out.x - k * 0.4; this.setBlockOpacity(b, 1 - k) }, ease.in)
    }
    this.remove(b)
  }

  async overflow() {
    const b = this.carried
    this.carried = null
    if (!b) { await this.alarm(); return }
    const p = b.position.clone()
    await this.tween(200, (k) => { if (this.ring) b.position.y = p.y - k * 0.4; else b.position.x = p.x - k * 0.22 }, ease.in)
    const red = this.alarm()
    await this.tween(640, (k) => {
      if (this.ring) b.position.y = p.y - 0.4 + k * 1.1
      else { b.position.x = p.x - 0.22 + k * 0.7; b.position.y = -k * 0.5; b.rotation.z = -k * 0.8 }
      this.setBlockOpacity(b, 1 - k * k)
    }, ease.out)
    this.remove(b)
    await red
  }

  async underflow() { await this.alarm() }

  async refuse(i: number) {
    const b = this.blocks[i]
    if (!b) return
    const y = b.position.y
    await this.tween(620, (k) => { b.position.y = y + Math.sin(k * 24) * 0.07 * (1 - k) }, (t) => t)
    b.position.y = y
  }
}
