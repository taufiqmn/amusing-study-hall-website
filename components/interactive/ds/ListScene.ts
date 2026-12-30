import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ease, type Block, type ThemeName } from './GlassScene'
import { FrameScene, type Job } from './FrameScene'
import type { ListFrame } from './basics'

const S = 0.84, STEP = 2.05, BEADS = 11
type Bead = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
type Link = { beads: Bead[]; tip: Bead; end: THREE.Vector3; bend: number; stop: THREE.Sprite; off: number }

/** A linked list: nodes stand at different heights, because in memory they can be anywhere.
 *  The arrows are beads of light that always run toward the next node. */
export class ListScene extends FrameScene<ListFrame> {
  private nodes = new Map<number, Block>()
  private links = new Map<number, Link>()

  constructor(host: HTMLElement, theme: ThemeName) { super(host, theme, { yaw: -0.14, pitch: 0.2 }); this.sparks.addTo(this.world) }

  private node(id: number, value: number): Block {
    const b = this.makeBlock(value, id, S, S, S * 0.72)
    const c = this.hue(value); b.userData.body.color.copy(c); b.userData.body.emissive.copy(c)
    // the pocket on the right holds the link
    const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.42, S * 0.86, S * 0.6, 5, 0.12), this.glass)
    pocket.position.x = S / 2 + 0.2
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), new THREE.MeshBasicMaterial({ color: '#ffc53d', toneMapped: false }))
    eye.position.x = S / 2 + 0.2
    b.add(pocket, eye)
    this.world.add(b)
    const bead = (r: number) => { const m: Bead = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffc53d', transparent: true, depthWrite: false, toneMapped: false })); this.world.add(m); return m }
    const tip: Bead = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 20), new THREE.MeshBasicMaterial({ color: '#ffb224', transparent: true, toneMapped: false }))
    const stop = this.sprite(this.text('end', { color: '#ffffff', bg: '#6b6590', size: 56 }), 0.3)
    this.world.add(tip, stop)
    this.links.set(id, { beads: Array.from({ length: BEADS }, () => bead(0.05)), tip, end: new THREE.Vector3(), bend: 0, stop, off: 0 })
    return b
  }

  protected plan(f: ListFrame, before: ListFrame | null): Job[] {
    const jobs: Job[] = [], n = f.order.length, slots = Math.max(3, n + (f.air ? 1 : 0))
    const x = (i: number) => (i - (n - 1) / 2) * STEP - 0.2
    const wave = (id: number) => Math.sin(id * 2.4) * 0.26
    const spot = (id: number): [number, number] => (f.air?.id === id ? [x(f.air.at - 0.5), 1.75] : [x(f.order.indexOf(id)), wave(id)])
    for (const { id, value } of f.nodes) {
      const [px, py] = spot(id)
      let b = this.nodes.get(id)
      if (!b) {
        const fresh = (b = this.node(id, value))
        this.nodes.set(id, fresh)
        fresh.position.set(px, before ? py + 0.8 : py, 0); fresh.scale.setScalar(0.01)
        this.aim(id, f, true)
        const wait = before ? 0 : 0.08 * f.order.indexOf(id)
        jobs.push((k) => fresh.scale.setScalar(Math.max(0.01, ease.out(Math.max(0, Math.min(1, (k - wait) / (1 - wait)))))))
      }
      this.go(jobs, b, px, py, 0)
      this.paint(jobs, b, f.tone[id] ?? 'plain', this.hue(value))
    }
    const live = new Set(f.nodes.map((m) => m.id))
    this.nodes.forEach((b, id) => {
      if (live.has(id)) return
      this.nodes.delete(id); this.farewell(b)
      const l = this.links.get(id); this.links.delete(id)
      if (l) for (const o of [...l.beads, l.tip, l.stop]) this.remove(o)
    })
    const tags: { name: string; x: number; y: number; z: number; down?: boolean }[] = []
    if (f.head !== null) { const [hx, hy] = spot(f.head); tags.push({ name: 'head', x: hx, y: hy + 0.82, z: 0.3, down: true }) }
    const level = new Map<number, number>()
    for (const [name, id] of f.marks) {
      if (id === null || name === 'head' || !live.has(id)) continue
      const [mx, my] = spot(id), q = level.get(id) ?? 0; level.set(id, q + 1)
      tags.push({ name, x: mx, y: my - 0.78 - q * 0.36, z: 0.3 })
    }
    this.tag(jobs, tags)
    const e0 = { ...this.extent }, e = { x: (slots * STEP) / 2 + 0.25, y: 2.0, z: 0.6 }
    if (!before) { this.extent = e; this.target.set(0, 0.42, 0) }
    else if (e0.x !== e.x) jobs.push((k) => { this.extent = { ...e, x: e0.x + (e.x - e0.x) * k } })
    return jobs
  }

  private goal(id: number, f: ListFrame) {
    const me = this.nodes.get(id)!, to = f.next[id]
    const mate = to === null || to === undefined ? null : this.nodes.get(to)
    if (!mate) return { p: me.position.clone().add(new THREE.Vector3(S / 2 + 0.72, -0.62, 0)), bend: 0, end: true }
    const dx = mate.position.x - me.position.x
    // the next node on the right: straight in. Anything else: an arc over the top.
    if (dx > 0 && dx < STEP * 1.25) return { p: mate.position.clone().add(new THREE.Vector3(-S / 2 - 0.16, 0, 0)), bend: 0.05, end: false }
    return { p: mate.position.clone().add(new THREE.Vector3(dx > 0 ? -0.18 : 0.18, S / 2 + 0.16, 0)), bend: 0.55 + Math.abs(dx) * 0.13, end: false }
  }
  private aim(id: number, f: ListFrame, now = false) {
    const l = this.links.get(id)
    if (!l) return
    const g = this.goal(id, f)
    if (now) { l.end.copy(g.p); l.bend = g.bend }
    return g
  }

  protected live(t: number, dt: number) {
    const f = this.shown
    if (!f) return false
    const pull = dt ? 1 - Math.pow(0.0006, dt) : 1
    this.links.forEach((l, id) => {
      const me = this.nodes.get(id)
      if (!me) return
      const g = this.goal(id, f)
      l.end.lerp(g.p, pull); l.bend += (g.bend - l.bend) * pull
      const a = me.position.clone().add(new THREE.Vector3((S / 2 + 0.2) * me.scale.x, 0, 0)), z = l.end
      const mid = a.clone().add(z).multiplyScalar(0.5); mid.y = Math.max(a.y, z.y) * (l.bend > 0.3 ? 1 : 0.5) + (l.bend > 0.3 ? l.bend * 2 : Math.min(a.y, z.y) * 0.5); mid.z += l.bend > 0.3 ? 0.5 : 0
      const at = (k: number) => new THREE.Vector3().addScaledVector(a, (1 - k) * (1 - k)).addScaledVector(mid, 2 * k * (1 - k)).addScaledVector(z, k * k)
      l.beads.forEach((b, i) => { const k = (i / BEADS + t * 0.32) % 1; b.position.copy(at(k * 0.95)); b.material.opacity = Math.min(1, k * 6) * (g.end ? 0.55 : 1) * Math.min(1, me.scale.x * 1.2) })
      const dir = z.clone().sub(at(0.93)).normalize()
      l.tip.position.copy(z).addScaledVector(dir, -0.06)
      if (dir.lengthSq() > 0.1) l.tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
      l.tip.visible = !g.end
      l.off += ((g.end ? 1 : 0) - l.off) * pull
      l.stop.material.opacity = l.off * Math.min(1, me.scale.x); l.stop.position.copy(z).add(new THREE.Vector3(0.12, 0, 0.05))
    })
    return true
  }
  protected after(f: ListFrame, before: ListFrame | null) {
    if (!before || f.kind !== 'good') return
    for (const [id, tone] of Object.entries(f.tone)) if (tone === 'done') { const b = this.nodes.get(Number(id)); if (b) this.sparks.burst(b.position.clone().setY(b.position.y + 0.4), ['#1fd08a', '#ffffff', '#ffe9a8'], 44, 1.8) }
  }
}
