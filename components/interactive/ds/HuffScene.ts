import * as THREE from 'three'
import type { Block, ThemeName } from './GlassScene'
import { FrameScene, type Job } from './FrameScene'
import type { HuffFrame } from './extra'

type Link = { m: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshPhysicalMaterial>; s: THREE.Sprite; child: number; top: number }
const VIOLET = new THREE.Color('#7c4dff'), CYAN = new THREE.Color('#12a9c9')
/** Letters lie on the ground. Two at a time get a new top, until one tree stands. */
export class HuffScene extends FrameScene<HuffFrame> {
  private word = ''
  private blocks: Block[] = []
  private links: Link[] = []
  private wide = 1.25
  constructor(host: HTMLElement, theme: ThemeName) { super(host, theme, { yaw: -0.16, pitch: 0.16 }) }
  private at(f: HuffFrame, id: number) { const [x, y] = f.place[id], n = new Set(f.word).size; return new THREE.Vector3((x - (n - 1) / 2) * this.wide, 0.4 + y * 1.22, 0) }

  private build(f: HuffFrame) {
    this.wipe(); this.word = f.word
    const n = new Set(f.word).size, all = 2 * n - 1
    this.wide = n > 6 ? 1.08 : 1.25; this.blocks = []; this.links = []
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.12, 80), this.glass); base.scale.set((n * this.wide) / 2 + 0.7, 1, 1.25); base.position.y = -0.1; this.world.add(base)
    for (let id = 0; id < all; id++) {
      const leaf = id < n, w = leaf ? f.nodes[id].w : 0, b = this.makeBlock(w, id, 0.78, 0.78, 0.6)
      b.userData.body.color.copy(leaf ? VIOLET : CYAN); b.userData.body.emissive.copy(b.userData.body.color)
      if (leaf) { const s = this.sprite(this.text(f.nodes[id].ch, { color: '#3b2500', bg: '#ffc53d', size: 70 }), 0.42); s.position.set(0, -0.62, 0.42); b.add(s) }
      b.position.copy(this.at(f, id)); b.visible = leaf; this.world.add(b); this.blocks.push(b)
    }
    this.target.set(0, (f.place[all - 1][1] * 1.22) / 2 + 0.25, 0)
    this.extent = { x: (n * this.wide) / 2 + 0.55, y: (f.place[all - 1][1] * 1.22) / 2 + 0.85, z: 1 }
  }
  protected plan(f: HuffFrame): Job[] {
    if (this.word !== f.word) this.build(f)
    const jobs: Job[] = []
    // links and tops that exist in this step
    const path = new Set<number>()
    if (f.path) { let i = f.nodes.length - 1; path.add(i); for (const c of f.path) { i = (c === '0' ? f.nodes[i].zero : f.nodes[i].one)!; path.add(i) } }
    this.blocks.forEach((b, id) => {
      const node = f.nodes[id], p = this.at(f, id)
      if (!node) { if (b.visible) jobs.push((k) => { b.scale.setScalar(Math.max(0.01, 1 - k)); if (k >= 1) b.visible = false }); return }
      if (!b.visible) {
        b.visible = true; this.relabel(b, node.w)
        b.position.copy(p).setY(p.y + 0.8); b.scale.setScalar(0.01)
        jobs.push((k) => b.scale.setScalar(Math.max(0.01, k)))
      } else jobs.push(() => b.scale.setScalar(1))
      const lift = f.pick.includes(id) && f.kind === 'info' ? 0.16 : 0
      this.go(jobs, b, p.x, p.y + lift, 0)
      this.paint(jobs, b, f.pick.includes(id) || path.has(id) ? 'gold' : 'plain', node.ch ? VIOLET : CYAN)
    })
    const want = f.nodes.filter((x) => x.zero !== null)
    for (const x of want) for (const [child, bit] of [[x.zero!, '0'], [x.one!, '1']] as const) if (!this.links.some((l) => l.child === child)) {
      const a = this.at(f, x.id), c = this.at(f, child), d = c.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 14), new THREE.MeshPhysicalMaterial({ color: '#f0a019', emissive: '#f0a019', emissiveIntensity: 0.35, roughness: 0.3, clearcoat: 1 }))
      m.position.copy(a).add(c).multiplyScalar(0.5).setZ(-0.1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.scale.set(1, 0.01, 1); m.userData.len = d.length()
      const s = this.sprite(this.text(bit, { color: '#ffffff', bg: '#7343ea', size: 60 }), 0.32); s.position.copy(m.position).add(new THREE.Vector3(bit === '0' ? -0.2 : 0.2, 0.1, 0.3)); s.material.opacity = 0
      this.world.add(m, s); this.links.push({ m, s, child, top: x.id })
    }
    for (const l of this.links) {
      const on = f.nodes.length > l.top, y0 = l.m.scale.y, y1 = on ? l.m.userData.len : 0.01, o0 = l.s.material.opacity, o1 = on && f.nodes.length === this.blocks.length && (f.tags[0] === 'walk' || f.codes.length > 0) ? 1 : 0
      const e0 = l.m.material.emissiveIntensity, e1 = path.has(l.child) ? 1.5 : 0.35
      jobs.push((k) => { l.m.scale.y = y0 + (y1 - y0) * k; l.m.visible = l.m.scale.y > 0.02; l.s.material.opacity = o0 + (o1 - o0) * k; l.m.material.emissiveIntensity = e0 + (e1 - e0) * k })
    }
    return jobs
  }
  private relabel(b: Block, w: number) {
    if (b.userData.value === w) return
    b.userData.value = w
    const m = b.userData.labels[0], tex = this.text(String(w), { color: '#ffffff', size: 110 }), img = tex.image as HTMLCanvasElement, mesh = b.children.find((x) => (x as THREE.Mesh).material === m) as THREE.Mesh
    m.map?.dispose(); m.map = tex; m.needsUpdate = true
    mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry((0.56 * img.width) / img.height, 0.56)
  }
  protected after(f: HuffFrame, before: HuffFrame | null) { if (f.kind === 'move' && before) this.sparks.burst(this.at(f, f.nodes.length - 1), ['#ffd45c', '#ffffff', '#2fd3f2'], 34, 1.6) }
}
