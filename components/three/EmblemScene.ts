import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { GlassScene, type ThemeName } from '../interactive/ds/GlassScene'

/** Glass for a see-through canvas: clear in the middle, bright where the surface turns away. */
const shell = (dark: boolean) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { k: { value: dark ? 0.75 : 1 } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying vec3 n; varying vec3 v; uniform float k; void main(){ vec3 N = normalize(n); float f = pow(1.0 - max(dot(N, normalize(v)), 0.0), 2.4); float s = pow(max(dot(N, normalize(vec3(-0.45, 0.75, 0.6))), 0.0), 60.0); float b = pow(max(dot(N, normalize(vec3(0.6, -0.7, 0.35))), 0.0), 18.0); vec3 c = mix(vec3(1.0), mix(vec3(0.72, 0.6, 1.0), vec3(0.55, 0.92, 1.0), N.y * 0.5 + 0.5), f * 0.45); gl_FragColor = vec4(c, clamp(0.09 + f * 0.8 + s * 0.9 + b * 0.35, 0.0, 0.95) * k); }',
})

export type Emblem = 'c' | 'java' | 'python' | 'dsa' | 'algo' | 'database' | 'matrix' | 'code'
const V = '#7c4dff', C = '#12b5d6', G = '#f7a823', R = '#ee4f8b', B = '#22b889'

/** One floating glass object for each course. It turns slowly and leans toward the pointer. */
export class EmblemScene extends GlassScene {
  private skin = shell(false)
  private parts: { o: THREE.Object3D; y: number; p: number }[] = []
  private at = { x: 0, y: 0, tx: 0, ty: 0 }
  private seen = true
  private calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private watch: IntersectionObserver
  private move = (e: PointerEvent) => { this.at.tx = e.clientX / window.innerWidth - 0.5; this.at.ty = e.clientY / window.innerHeight - 0.5 }

  constructor(host: HTMLElement, theme: ThemeName, kind: Emblem) {
    super(host, theme, { yaw: -0.35, pitch: 0.22 }, true)
    this.dock = 0
    this.draw(kind)
    this.target.set(0, 0, 0)
    this.extent = { x: 1.5, y: 1.5, z: 0.7 }
    this.themeChanged()
    window.addEventListener('pointermove', this.move, { passive: true })
    this.watch = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.invalidate() })
    this.watch.observe(host)
    this.invalidate()
  }

  protected themeChanged() { if (this.skin) this.skin.uniforms.k.value = this.theme === 'dark' ? 0.75 : 1 }
  private solid(color: string) {
    return new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, emissive: color, emissiveIntensity: 0.2, envMapIntensity: 0.7 })
  }
  private put(o: THREE.Object3D, x: number, y: number, z = 0) { o.position.set(x, y, z); this.world.add(o); this.parts.push({ o, y, p: this.parts.length * 0.9 }); return o }
  private box(w: number, h: number, d: number, m: THREE.Material, r = 0.12) { return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, h / 2.05, w / 2.05, d / 2.05)), m) }
  private tube(points: [number, number][], radius: number, m: THREE.Material) {
    const path = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'catmullrom', 0.5)
    const g = new THREE.Group()
    g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 90, radius, 22), m))
    for (const p of [points[0], points[points.length - 1]]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), m); cap.position.set(p[0], p[1], 0); g.add(cap) }
    return g
  }

  private draw(kind: Emblem) {
    if (kind === 'c') {
      // the letter C: a coloured core inside a glass tube
      const arc = Math.PI * 1.46, turn = Math.PI * 0.27
      for (const [r, m] of [[0.2, this.solid(C)], [0.37, this.skin]] as const) {
        const g = new THREE.Group()
        g.add(new THREE.Mesh(new THREE.TorusGeometry(1.02, r, 28, 90, arc), m))
        for (const a of [0, arc]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), m); s.position.set(Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0); g.add(s) }
        g.rotation.z = turn
        this.world.add(g)
      }
      this.put(new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), this.solid(G)), 0.1, 0)
    }
    if (kind === 'java' || kind === 'code') {
      const brace: [number, number][] = [[0.42, 1.2], [0.05, 1.1], [0, 0.65], [-0.05, 0.2], [-0.42, 0], [-0.05, -0.2], [0, -0.65], [0.05, -1.1], [0.42, -1.2]]
      const [a, b] = kind === 'java' ? [G, R] : [V, C]
      for (const [side, color] of [[-1, a], [1, b]] as const) {
        const pts = brace.map(([x, y]) => [x * -side * 1 , y] as [number, number])
        const g = new THREE.Group()
        g.add(this.tube(pts, 0.13, this.solid(color)), this.tube(pts, 0.25, this.skin))
        this.put(g, side * 0.95, 0)
      }
      this.put(this.box(0.52, 0.52, 0.52, this.solid(kind === 'java' ? V : G)), 0, 0)
    }
    if (kind === 'python') {
      // indented lines: the shape of Python code
      const rows: [number, number, string][] = [[0, 1.75, V], [0.42, 1.55, C], [0.84, 1.25, G], [0.42, 1.3, C], [0, 1.0, V]]
      rows.forEach(([x, w, color], i) => {
        const g = new THREE.Group()
        g.add(this.box(w - 0.18, 0.2, 0.2, this.solid(color), 0.1), this.box(w, 0.4, 0.44, this.skin, 0.19))
        this.put(g, -1.05 + x + w / 2, 1.04 - i * 0.52)
      })
    }
    if (kind === 'algo') {
      // a small graph: places, roads, and the shortest way in gold
      const at: [number, number][] = [[-1.2, 0], [-0.35, 1], [-0.2, -0.95], [0.85, 0.75], [1.15, -0.6]]
      for (const [a, b, lit] of [[0, 1, 0], [1, 3, 0], [2, 4, 1], [0, 2, 1], [1, 2, 0], [3, 4, 0]]) this.put(this.tube([at[a], [(at[a][0] + at[b][0]) / 2, (at[a][1] + at[b][1]) / 2], at[b]], lit ? 0.1 : 0.06, this.solid(lit ? G : B)), 0, 0)
      at.forEach(([x, y], i) => { this.put(new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 22), this.solid([G, V, G, C, G][i])), x, y); this.put(new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 22), this.skin), x, y) })
    }
    if (kind === 'dsa') [V, C, G].forEach((c, i) => { const g = new THREE.Group(); g.add(this.box(1.7, 0.42, 1.1, this.solid(c), 0.16), this.box(1.96, 0.62, 1.36, this.skin, 0.24)); this.put(g, 0, -0.85 + i * 0.82) })
    if (kind === 'database') [V, C, B].forEach((c, i) => {
      const g = new THREE.Group()
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.34, 56), this.solid(c)), new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.56, 56), this.skin))
      this.put(g, 0, -0.76 + i * 0.76)
    })
    if (kind === 'matrix') for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) this.put(new THREE.Mesh(new THREE.SphereGeometry(r === c ? 0.36 : 0.3, 32, 22), r === c ? this.solid([V, C, G][r]) : this.skin), (c - 1) * 0.86, (1 - r) * 0.86)
  }

  protected spin(now: number) {
    if (!this.at || !this.seen) return false
    const t = now / 1000
    this.at.x += (this.at.tx - this.at.x) * 0.07
    this.at.y += (this.at.ty - this.at.y) * 0.07
    this.world.rotation.set(this.at.y * 0.5, Math.sin(t * 0.5) * 0.34 + this.at.x * 0.9, 0)
    for (const { o, y, p } of this.parts) o.position.y = y + Math.sin(t * 1.1 + p) * 0.045
    return !this.calm && !document.hidden
  }

  dispose() {
    window.removeEventListener('pointermove', this.move)
    this.watch.disconnect()
    super.dispose()
  }
}
