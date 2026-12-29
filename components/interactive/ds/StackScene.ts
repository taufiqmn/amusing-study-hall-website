import * as THREE from 'three'
import { GlassScene, ease, rimLine, roundedRect, type Block, type ThemeName } from './GlassScene'

const W = 2.3, D = 1.5, H = 0.56, STEP = 0.62, WALL = 0.09

/** A glass box, open at the top. Slot i sits at height i * STEP. */
export class StackScene extends GlassScene {
  private size = 5
  private blocks: (Block | null)[] = []
  private ghosts: (Block | null)[] = []
  private carried: Block | null = null
  private box: THREE.Group | null = null
  private indexes: THREE.Sprite[] = []
  private pointer!: THREE.Sprite
  private top = -1

  constructor(host: HTMLElement, theme: ThemeName, size: number) {
    super(host, theme, { yaw: -0.42, pitch: 0.3 })
    this.build(size, [], -1)
  }

  private y(i: number) { return i * STEP + STEP / 2 }

  build(size: number, memory: (number | null)[], top: number) {
    for (const o of [...this.world.children]) this.remove(o)
    this.size = size
    this.blocks = []
    this.ghosts = []
    this.carried = null
    const tall = size * STEP

    const box = new THREE.Group()
    const wall = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRect(W + 0.42, D + 0.42, 0.3, WALL), { depth: tall + 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 10 }),
      this.glass,
    )
    wall.rotation.x = -Math.PI / 2
    const floor = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRect(W + 0.42, D + 0.42, 0.3), { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 10 }),
      this.glass,
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.12
    const lip = rimLine(W + 0.4, D + 0.4, 0.29), foot = rimLine(W + 0.46, D + 0.46, 0.32)
    lip.position.y = tall + 0.17
    foot.position.y = -0.13
    ;(foot.material as THREE.MeshBasicMaterial).opacity = 0.5
    box.add(wall, floor, lip, foot)
    this.box = box
    this.world.add(box)

    this.indexes = Array.from({ length: size }, (_, i) => {
      const s = this.sprite(this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.24)
      s.position.set(-W / 2 - 0.62, this.y(i), -D / 2)
      s.material.opacity = 0.62
      this.world.add(s)
      return s
    })

    this.top = top
    this.pointer = this.sprite(this.pointerTex(top), 0.36)
    this.pointer.position.copy(this.pointerAt(top))
    this.world.add(this.pointer)

    memory.forEach((v, i) => {
      if (v === null) return
      if (i <= top) this.blocks[i] = this.add(v, i)
      else this.ghosts[i] = this.ghost(v, i)
    })

    this.target.set(0.28, tall / 2 + 0.24, 0)
    this.extent = { x: 2.35, y: tall / 2 + 0.95, z: 0.9 }
    this.invalidate()
  }

  private pointerTex(i: number) { return this.text(`top = ${i}`, { color: '#3b2500', bg: '#ffc53d', size: 64, arrow: 'left' }) }
  private pointerAt(i: number) { return new THREE.Vector3(W / 2 + 1.05, i < 0 ? -0.36 : this.y(i), D / 2) }

  private add(v: number, i: number) {
    const b = this.makeBlock(v, i, W, H, D)
    b.position.y = this.y(i)
    this.world.add(b)
    return b
  }

  private ghost(v: number, i: number) {
    const g = this.makeBlock(v, -1, W, H, D)
    g.position.y = this.y(i)
    this.setBlockOpacity(g, 0.26, 0.75)
    this.world.add(g)
    return g
  }

  // the base class calls this once before `indexes` exists, hence the ?.
  protected themeChanged() {
    this.indexes?.forEach((s, i) => this.swapText(s, this.text(`[${i}]`, { color: this.ink, size: 64 }), 0.24))
  }

  private get hoverY() { return this.size * STEP + 0.72 }

  /** the new block waits above the opening */
  async carry(value: number) {
    if (this.carried) this.remove(this.carried)
    const b = this.makeBlock(value, -1, W, H, D)
    this.carried = b
    this.world.add(b)
    this.setBlockOpacity(b, 0)
    await this.tween(360, (k) => { b.position.y = this.hoverY + (1 - k) * 0.5; this.setBlockOpacity(b, k) }, ease.out)
    this.setBlockOpacity(b, 1)
  }

  async movePointer(i: number) {
    const from = this.pointer.position.clone(), to = this.pointerAt(i)
    this.top = i
    this.swapText(this.pointer, this.pointerTex(i), 0.36)
    await this.tween(420, (k) => this.pointer.position.lerpVectors(from, to, k))
  }

  async drop(i: number) {
    const b = this.carried
    if (!b) return
    this.carried = null
    const old = this.ghosts[i]
    if (old) { this.remove(old); this.ghosts[i] = null }
    b.userData.index = i
    this.blocks[i] = b
    const y0 = b.position.y, y1 = this.y(i)
    await this.tween(780, (k) => { b.position.y = y0 + (y1 - y0) * k }, ease.bounce)
    await this.tween(160, (k) => { const s = Math.sin(k * Math.PI) * 0.05; b.scale.set(1 + s * 0.4, 1 - s, 1 + s * 0.4) }, (t) => t)
    b.scale.set(1, 1, 1)
  }

  /** no room: the block lands on the pile and slides off */
  async overflow() {
    const b = this.carried
    this.carried = null
    if (!b) { await this.alarm(); return }
    const y0 = b.position.y, y1 = this.y(this.size) + 0.12
    await this.tween(320, (k) => { b.position.y = y0 + (y1 - y0) * k }, ease.in)
    const red = this.alarm()
    await this.tween(760, (k) => {
      b.position.set(k * 2.5, y1 + Math.sin(k * Math.PI) * 0.6 - k * 0.7, k * 0.5)
      b.rotation.z = -k * 1.5
      this.setBlockOpacity(b, Math.min(1, 2.2 - 2.2 * k))
    }, (t) => t)
    this.remove(b)
    await red
  }

  async underflow() {
    const p = this.pointer, x = p.position.x
    await Promise.all([
      this.alarm(),
      this.tween(700, (k) => { p.position.x = x + Math.sin(k * 26) * 0.12 * (1 - k) }, (t) => t),
    ])
    p.position.x = x
  }

  /** look at the top block without taking it */
  async peek() {
    const b = this.blocks[this.top]
    if (!b) return
    const y = this.y(this.top)
    await Promise.all([this.glow(b, 1000), this.tween(1000, (k) => { b.position.y = y + Math.sin(k * Math.PI) * 0.2 }, (t) => t)])
    b.position.y = y
  }

  async read(i: number) { const b = this.blocks[i]; if (b) await this.glow(b, 600) }

  /** block i leaves through the opening; its old value stays behind as a ghost */
  async lift(i: number, keepGhost = true) {
    const b = this.blocks[i]
    if (!b) return
    this.blocks[i] = null
    b.userData.index = -1
    if (keepGhost) this.ghosts[i] = this.ghost(b.userData.value, i)
    const y0 = b.position.y, y1 = this.hoverY + 0.15
    await this.tween(560, (k) => { b.position.y = y0 + (y1 - y0) * k })
    await this.tween(460, (k) => { b.position.set(-k * 1.9, y1 + k * 0.25, k * 0.4); b.rotation.z = k * 0.45; this.setBlockOpacity(b, 1 - k) }, ease.in)
    this.remove(b)
  }

  /** pulled from the side: it will not move */
  async refuse(i: number) {
    const b = this.blocks[i]
    if (!b) return
    await this.tween(620, (k) => { b.position.x = Math.sin(k * 24) * 0.07 * (1 - k) }, (t) => t)
    b.position.x = 0
  }
}
