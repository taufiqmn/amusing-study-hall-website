import * as THREE from 'three'
import { GlassScene, ease, type ThemeName } from '../ds/GlassScene'

export type Jar = { name: string; size: number; value: string; color: string }

/** Glass jars, one for each type. A bigger type gets a bigger jar. */
export class JarScene extends GlassScene {
  private jars: { liquid: THREE.Mesh; value: THREE.Sprite; h: number; r: number; fill: number }[] = []
  private names: { s: THREE.Sprite; text: string }[] = []

  constructor(host: HTMLElement, theme: ThemeName, list: Jar[]) {
    super(host, theme, { yaw: -0.16, pitch: 0.2 })
    this.dock = 0
    const R = list.map((j) => 0.34 + Math.sqrt(j.size) * 0.17), gap = 0.42
    const total = R.reduce((a, r) => a + r * 2, 0) + gap * (list.length - 1)
    let x = -total / 2
    list.forEach((j, i) => {
      const r = R[i], h = r * 2.1, cx = x + r
      x += r * 2 + gap
      const wall = [[0, 0], [r * 0.82, 0], [r * 0.97, 0.04], [r, 0.16], [r, h * 0.82], [r * 0.9, h * 0.94], [r * 0.92, h], [r * 0.84, h], [r * 0.82, h * 0.93], [r * 0.9, h * 0.8], [r * 0.9, 0.18], [r * 0.8, 0.09], [0, 0.09]].map(([a, b]) => new THREE.Vector2(a, b))
      const jar = new THREE.Mesh(new THREE.LatheGeometry(wall, 48), this.glass)
      const liquid = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.87, r * 0.8, 1, 40),
        new THREE.MeshPhysicalMaterial({ color: j.color, roughness: 0.15, clearcoat: 1, emissive: j.color, emissiveIntensity: 0.25, envMapIntensity: 0.5 }),
      )
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, 0.014, 6, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, toneMapped: false }))
      rim.rotation.x = Math.PI / 2; rim.position.y = h
      const g = new THREE.Group()
      g.position.x = cx
      const value = this.sprite(this.text(j.value, { color: '#ffffff', size: 90 }), Math.min(0.42, (r * 1.5) / Math.max(1, j.value.length * 0.55)))
      const name = this.sprite(this.text(j.name, { color: this.ink, size: 72 }), 0.27)
      name.position.set(0, -0.3, r * 0.5)
      this.names.push({ s: name, text: j.name })
      g.add(jar, liquid, rim, value, name)
      this.world.add(g)
      this.jars[i] = { liquid, value, h, r, fill: 0 }
      this.level(i, 0.12)
    })
    const tall = Math.max(...R) * 2.1
    this.target.set(0, tall / 2 - 0.1, 0)
    this.extent = { x: total / 2 + 0.25, y: tall / 2 + 0.5, z: 0.7 }
    this.invalidate()
  }

  private level(i: number, k: number) {
    const j = this.jars[i], tall = Math.max(0.02, (j.h * 0.8 - 0.1) * k)
    j.fill = k
    j.liquid.scale.y = tall
    j.liquid.position.y = 0.1 + tall / 2
    j.value.position.set(0, 0.1 + tall * 0.5, j.r)
    j.value.material.opacity = Math.max(0, (k - 0.45) * 2)
  }

  protected themeChanged() { this.names?.forEach((n) => this.swapText(n.s, this.text(n.text, { color: this.ink, size: 72 }), 0.27)) }

  /** pour into one jar, let the others settle */
  async pour(i: number) {
    await Promise.all(this.jars.map((j, k) => {
      const from = j.fill, to = k === i ? 0.9 : 0.12
      if (Math.abs(from - to) < 0.01) return Promise.resolve()
      return this.tween(k === i ? 900 : 420, (t) => {
        this.level(k, from + (to - from) * t)
        if (k === i) j.liquid.rotation.z = Math.sin(t * 16) * 0.05 * (1 - t)
      }, ease.out)
    }))
  }
}
