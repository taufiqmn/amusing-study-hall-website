import * as THREE from 'three'

const MAX = 420

/** Small bursts of light, for moments that deserve one. */
export class Sparks {
  private pos = new Float32Array(MAX * 3)
  private col = new Float32Array(MAX * 3)
  private vel = new Float32Array(MAX * 3)
  private life = new Float32Array(MAX)
  private next = 0
  private live = 0
  private points: THREE.Points | null = null

  addTo(parent: THREE.Object3D) {
    this.life.fill(0); this.live = 0
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3))
    g.setAttribute('life', new THREE.BufferAttribute(this.life, 1))
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, vertexColors: true,
      vertexShader: 'attribute float life; varying vec3 c; varying float a; void main(){ c=color; a=life; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=(life>0.?1.:0.)*(40.+90.*life)/-mv.z; gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec3 c; varying float a; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(c, smoothstep(.5,.1,r)*min(1.,a*1.6)); }',
    }))
    this.points.frustumCulled = false
    this.points.renderOrder = 9
    parent.add(this.points)
  }

  burst(at: THREE.Vector3, colors: string[], n = 40, power = 1.6) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = new THREE.Color()
    for (let k = 0; k < n; k++) {
      const i = this.next, a = Math.random() * Math.PI * 2, up = Math.random(), s = power * (0.35 + Math.random() * 0.65)
      this.next = (i + 1) % MAX
      this.pos.set([at.x, at.y, at.z], i * 3)
      this.vel.set([Math.cos(a) * s * (1 - up * 0.5), (0.4 + up) * s, Math.sin(a) * s * (1 - up * 0.5)], i * 3)
      c.set(colors[k % colors.length]).convertLinearToSRGB(); this.col.set([c.r, c.g, c.b], i * 3)
      this.life[i] = 0.7 + Math.random() * 0.3
    }
    this.live = 1
  }

  /** true while anything is still flying */
  step(dt: number): boolean {
    if (!this.live || !this.points) return false
    let any = false
    for (let i = 0; i < MAX; i++) {
      if (this.life[i] <= 0) continue
      this.life[i] = Math.max(0, this.life[i] - dt * 1.05)
      if (this.life[i] > 0) any = true
      const j = i * 3
      this.vel[j + 1] -= dt * 3.4
      for (let q = 0; q < 3; q++) this.pos[j + q] += this.vel[j + q] * dt
    }
    const a = this.points.geometry.attributes
    a.position.needsUpdate = a.color.needsUpdate = a.life.needsUpdate = true
    if (!any) this.live = 0
    return any
  }
}
