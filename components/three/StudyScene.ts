import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { GlassScene, ease, type ThemeName } from '../interactive/ds/GlassScene'
import { SHAPES, sampleShape, type ShapeId } from './shapes'

// The home page scene: a student reads, stars rise from the book and become an idea,
// some code, a stack... The head follows the pointer, the lamp can be switched off.

const CLOUD = new THREE.Vector3(0, 3.72, 0.1)
const BOOK = new THREE.Vector3(0, 1.2, 0.34)

const POINT_VERT = `
attribute vec3 from, to, ca, cb; attribute float seed;
uniform float m, t, size, still; uniform vec3 cloud, book; uniform vec2 spin;
varying vec3 vc; varying float va;
vec3 turn(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z); }
void main(){
  float k = smoothstep(seed*.45, seed*.45+.55, m);
  float mid = sin(k*3.14159);
  vec3 p = mix(from, to, k);
  p = turn(p, spin.x + mid*(2.4+seed*2.));
  p.x *= 1.+mid*.55; p.z *= 1.+mid*.55; p.y -= mid*(.35+seed*.75);
  p += cloud + vec3(0., sin(t*1.1)*.05, 0.);
  p += .012*vec3(sin(t*1.7+seed*50.), cos(t*1.3+seed*70.), sin(t*1.9+seed*90.));
  vc = mix(ca, cb, k);
  va = (.6+.4*sin(t*(1.5+seed*3.)+seed*80.))*(1.+mid*.5);
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_PointSize = size*(.7+fract(seed*77.)*1.1+step(.97,fract(seed*331.))*2.2)/-mv.z;
  gl_Position = projectionMatrix*mv;
}`
const RISE_VERT = `
attribute float seed; uniform float t, size; uniform vec3 cloud, book; varying vec3 vc; varying float va;
void main(){
  float s2=fract(seed*57.3), s3=fract(seed*311.7);
  float k = fract(t*(.10+s2*.09)+seed);
  float r = mix(.42, .16+s3*.55, k)*(.35+.65*s2);
  float a = seed*40.+t*.5+k*5.;
  r += sin(k*3.14159)*.62; // go round the head, not across the face
  vec3 p = mix(book, cloud-vec3(0.,.55,0.), k)+vec3(cos(a)*r*1.35, 0., sin(a)*r);
  vc = mix(vec3(1.,.82,.45), mix(vec3(.62,.48,1.),vec3(.3,.82,1.),s3), k);
  va = smoothstep(0.,.12,k)*(1.-smoothstep(.72,1.,k))*.75;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_PointSize = size*(.5+s2*1.1)/-mv.z;
  gl_Position = projectionMatrix*mv;
}`
const POINT_FRAG = `
uniform float dark, power; varying vec3 vc; varying float va;
void main(){
  float r=length(gl_PointCoord-.5);
  float a=mix(smoothstep(.5,.0,r)*.55+smoothstep(.22,.05,r)*.7, smoothstep(.5,.0,r)*.16+smoothstep(.2,.04,r)*.55, dark)*va*power;
  vec3 c=mix(vc*vc*.78, mix(vc,vec3(1.),smoothstep(.14,.0,r)*.35), dark);
  a=clamp(a,0.,1.);
  gl_FragColor=vec4(c*a, a*(1.-dark));
}`

export class StudyScene extends GlassScene {
  private phone = window.matchMedia('(pointer: coarse)').matches
  private count = this.phone ? 1700 : 3200
  private stars!: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>
  private rise!: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>
  private body = new THREE.Group()
  private head = new THREE.Group()
  private lids: THREE.Object3D[] = []
  private hand = new THREE.Group()
  private page!: THREE.Mesh
  private steam: THREE.Mesh[] = []
  private lampHead = new THREE.Group()
  private beam!: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private spot!: THREE.SpotLight
  private glowLight!: THREE.PointLight
  private bulb!: THREE.MeshBasicMaterial
  private stage: THREE.MeshPhysicalMaterial[] = []
  private lamp = 1
  private at = { x: 0, y: 0, tx: 0, ty: 0 }
  private seen = true
  private calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private shape: ShapeId = 'idea'
  private morph = 1
  private watch: IntersectionObserver
  private last = 0
  private move = (e: PointerEvent) => { this.at.tx = e.clientX / window.innerWidth - 0.5; this.at.ty = e.clientY / window.innerHeight - 0.5 }
  onLamp: (on: boolean) => void = () => {}
  onTap: () => void = () => {}

  constructor(private box: HTMLElement, theme: ThemeName) {
    super(box, theme, { yaw: -0.42, pitch: 0.2 }, true)
    this.dock = 0
    this.renderer.shadowMap.enabled = !this.phone
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.target.set(0, 2.02, 0)
    this.extent = { x: 2.2, y: 2.6, z: 1.25 }
    this.build()
    this.makeStars()
    this.themeChanged()
    window.addEventListener('pointermove', this.move, { passive: true })
    box.addEventListener('pointerdown', this.down)
    box.addEventListener('pointerup', this.tap)
    this.watch = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.invalidate() })
    this.watch.observe(box)
    this.world.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).type === 'MeshPhysicalMaterial') { m.castShadow = true; m.receiveShadow = true } })
    this.show('idea', true)
  }

  /* ---------- building ---------- */

  private mat(color: string, rough = 0.55, more: THREE.MeshPhysicalMaterialParameters = {}) {
    return new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.4, sheenRoughness: 0.6, ...more })
  }
  private add(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o
  }
  private rbox(w: number, h: number, d: number, r = 0.05) { return new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.05, h / 2.05, d / 2.05)) }
  private limb(points: number[][], r: number, m: THREE.Material) {
    const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])))
    const g = new THREE.Group()
    this.add(g, new THREE.TubeGeometry(c, 28, r, 16), m)
    for (const p of [points[0], points[points.length - 1]]) this.add(g, new THREE.SphereGeometry(r, 18, 14), m, p[0], p[1], p[2])
    return g
  }

  private build() {
    const w = this.world
    const wood = this.mat('#e8a765', 0.5), white = this.mat('#f5f0ff', 0.4), dark = this.mat('#2a2050', 0.45)
    const violet = this.mat('#7650ff', 0.75), deep = this.mat('#5a35de', 0.8), cyan = this.mat('#25c3e6', 0.35), gold = this.mat('#ffbe45', 0.4), pink = this.mat('#ff6f9f', 0.5)

    // round island with a rug
    const ground = this.mat('#4b35a8', 0.35, { clearcoat: 1, clearcoatRoughness: 0.12 })
    const rug = this.mat('#7a5cff', 0.9)
    this.stage = [ground, rug]
    const disc = this.add(w, new THREE.CylinderGeometry(2.05, 1.92, 0.2, 80), ground, 0, -0.1, 0)
    disc.castShadow = false
    this.add(w, new THREE.CylinderGeometry(1.55, 1.55, 0.03, 72), rug, 0, 0.015, 0)
    const rim = this.add(w, new THREE.TorusGeometry(2.05, 0.022, 8, 120), new THREE.MeshBasicMaterial({ color: '#cbb8ff', toneMapped: false }), 0, 0, 0)
    rim.rotation.x = Math.PI / 2

    // desk
    this.add(w, this.rbox(2.75, 0.1, 1.15, 0.05), wood, 0, 1.06, 0.38)
    for (const x of [-1.2, 1.2]) for (const z of [-0.05, 0.82]) this.add(w, new THREE.CylinderGeometry(0.045, 0.035, 1.02, 14), white, x, 0.52, z)
    this.add(w, this.rbox(0.62, 0.5, 0.92, 0.05), white, 0.92, 0.76, 0.38)
    for (const y of [0.64, 0.88]) this.add(w, new THREE.SphereGeometry(0.035, 14, 10), gold, 0.92, y, 0.86)

    // chair
    this.add(w, this.rbox(0.95, 0.12, 0.8, 0.06), cyan, 0, 0.62, -0.62)
    this.add(w, this.rbox(0.95, 0.95, 0.12, 0.06), cyan, 0, 1.2, -1.02)
    this.add(w, new THREE.CylinderGeometry(0.05, 0.05, 0.5, 14), dark, 0, 0.34, -0.62)
    this.add(w, new THREE.CylinderGeometry(0.42, 0.46, 0.06, 32), dark, 0, 0.07, -0.62)

    this.person(violet, deep, dark, gold)

    // open book, with one page that turns
    const book = new THREE.Group()
    book.position.copy(BOOK).setY(1.13)
    book.rotation.x = 0.1
    w.add(book)
    this.add(book, this.rbox(1.06, 0.035, 0.7, 0.017), pink, 0, 0, 0)
    const paper = this.mat('#fffaf0', 0.8, { emissive: '#ffd58a', emissiveIntensity: 0.28 })
    const lines = this.pageTexture()
    for (const s of [-1, 1]) {
      const p = this.add(book, this.rbox(0.49, 0.06, 0.64, 0.02), paper, s * 0.25, 0.045, 0)
      p.rotation.z = s * 0.09
      const text = this.add(book, new THREE.PlaneGeometry(0.4, 0.54), new THREE.MeshBasicMaterial({ map: lines, transparent: true, opacity: 0.6, depthWrite: false }), s * 0.25, 0.081, 0)
      text.rotation.set(-Math.PI / 2, s * 0.09, 0)
    }
    const leaf = new THREE.PlaneGeometry(0.47, 0.62, 12, 1)
    leaf.rotateX(-Math.PI / 2); leaf.translate(0.235, 0, 0)
    this.page = this.add(book, leaf, new THREE.MeshPhysicalMaterial({ color: '#fffaf0', side: THREE.DoubleSide, roughness: 0.8, emissive: '#ffd58a', emissiveIntensity: 0.3 }), 0, 0.09, 0)

    // books, mug, plant
    ;([['#25c3e6', 0.62, 0.05], ['#7650ff', 0.56, -0.12], ['#ffbe45', 0.5, 0.16]] as const).forEach(([c, len, turn], i) => {
      const g = new THREE.Group()
      g.position.set(1.02, 1.17 + i * 0.125, 0.34); g.rotation.y = turn; w.add(g)
      this.add(g, this.rbox(len, 0.115, 0.44, 0.025), this.mat(c, 0.5))
      this.add(g, this.rbox(len - 0.05, 0.078, 0.44, 0.01), this.mat('#fffaf0', 0.9), 0.0, 0, 0.012)
    })
    const pot = this.add(w, new THREE.CylinderGeometry(0.13, 0.1, 0.19, 24), pink, 1.05, 1.58, 0.33)
    for (let i = 0; i < 7; i++) {
      const l = this.add(pot, new THREE.SphereGeometry(0.09, 14, 10), this.mat(i % 2 ? '#38c98f' : '#23a877', 0.6), Math.cos(i * 0.9) * 0.09, 0.2 + (i % 3) * 0.055, Math.sin(i * 0.9) * 0.09)
      l.scale.set(0.62, 1.65, 0.62); l.rotation.set(Math.sin(i * 0.9) * 0.6, 0, -Math.cos(i * 0.9) * 0.6)
    }
    const mug = this.add(w, new THREE.CylinderGeometry(0.1, 0.09, 0.19, 28), cyan, -0.78, 1.205, 0.66)
    this.add(mug, new THREE.CylinderGeometry(0.083, 0.083, 0.01, 24), this.mat('#8a4b22', 0.3), 0, 0.093, 0)
    this.add(mug, new THREE.TorusGeometry(0.058, 0.017, 10, 24), cyan, -0.11, 0, 0)
    for (let i = 0; i < 3; i++) {
      const s = this.add(w, new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }))
      this.steam.push(s)
    }

    this.makeLamp(dark, gold)
  }

  private person(shirt: THREE.Material, deep: THREE.Material, dark: THREE.Material, gold: THREE.Material) {
    const skin = this.mat('#c68555', 0.6), hair = this.mat('#1c1430', 0.5, { clearcoat: 0.6 })
    this.world.add(this.body)
    // torso, hood, neck
    const torso = this.add(this.body, new THREE.CapsuleGeometry(0.4, 0.5, 12, 32), shirt, 0, 1.14, -0.55)
    torso.scale.set(1.02, 1, 0.78)
    for (const x of [-0.3, 0.3]) this.add(this.body, new THREE.SphereGeometry(0.2, 24, 18), shirt, x, 1.5, -0.52)
    const hood = this.add(this.body, new THREE.TorusGeometry(0.21, 0.09, 16, 40), deep, 0, 1.68, -0.57)
    hood.rotation.x = Math.PI / 2 - 0.25
    this.add(this.body, new THREE.CylinderGeometry(0.11, 0.13, 0.2, 20), skin, 0, 1.75, -0.54)
    for (const x of [-0.07, 0.07]) this.body.add(this.limb([[x, 1.62, -0.27], [x * 1.2, 1.5, -0.2], [x * 1.1, 1.38, -0.185]], 0.011, this.mat('#ffffff')))

    // legs
    const denim = this.mat('#3a4fa8', 0.8), shoe = this.mat('#ffffff', 0.5)
    for (const s of [-1, 1]) {
      this.body.add(this.limb([[s * 0.2, 0.78, -0.55], [s * 0.24, 0.8, -0.12], [s * 0.25, 0.72, 0.1], [s * 0.24, 0.4, 0.12], [s * 0.24, 0.16, 0.06]], 0.13, denim))
      this.add(this.body, this.rbox(0.2, 0.13, 0.36, 0.06), shoe, s * 0.24, 0.095, 0.14)
    }
    // arms: left one holds the page, right one writes
    this.body.add(this.limb([[-0.42, 1.48, -0.5], [-0.66, 1.24, -0.16], [-0.42, 1.2, 0.22]], 0.115, shirt))
    this.add(this.body, new THREE.SphereGeometry(0.105, 20, 16), skin, -0.35, 1.215, 0.31).scale.set(1, 0.75, 1.2)
    this.hand.add(this.limb([[0.42, 1.48, -0.5], [0.7, 1.24, -0.14], [0.46, 1.21, 0.24]], 0.115, shirt))
    this.add(this.hand, new THREE.SphereGeometry(0.105, 20, 16), skin, 0.38, 1.22, 0.34).scale.set(1, 0.8, 1.2)
    const pencil = this.add(this.hand, new THREE.CylinderGeometry(0.017, 0.017, 0.36, 8), gold, 0.33, 1.32, 0.4)
    pencil.rotation.set(0.45, 0, -0.5)
    this.body.add(this.hand)

    // head
    const h = this.head
    h.position.set(0, 1.86, -0.52)
    this.body.add(h)
    const skull = this.add(h, new THREE.SphereGeometry(0.4, 40, 32), skin, 0, 0.33, 0)
    skull.scale.set(1, 1.02, 0.95)
    for (const s of [-1, 1]) this.add(h, new THREE.SphereGeometry(0.075, 16, 12), skin, s * 0.395, 0.29, 0.01)
    this.add(h, new THREE.SphereGeometry(0.046, 16, 12), skin, 0, 0.255, 0.385)
    // hair: a cap at the back, soft locks in front
    const cap = this.add(h, new THREE.SphereGeometry(0.432, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, 0, 0.36, -0.028)
    cap.rotation.x = -0.36
    for (const [x, y, z, r] of [[-0.27, 0.6, 0.21, 0.15], [-0.11, 0.655, 0.28, 0.16], [0.08, 0.66, 0.28, 0.16], [0.25, 0.6, 0.22, 0.145], [0, 0.78, 0.05, 0.17], [-0.2, 0.75, 0.02, 0.15], [0.21, 0.74, 0, 0.15]]) this.add(h, new THREE.SphereGeometry(r, 20, 16), hair, x, y, z)
    // face
    const ink = new THREE.MeshBasicMaterial({ color: '#1a1130' }), shine = new THREE.MeshBasicMaterial({ color: '#ffffff' })
    for (const s of [-1, 1]) {
      const eye = new THREE.Group()
      eye.position.set(s * 0.145, 0.33, 0.365)
      this.add(eye, new THREE.SphereGeometry(0.042, 18, 14), ink).scale.set(0.85, 1.25, 0.45)
      this.add(eye, new THREE.SphereGeometry(0.013, 10, 8), shine, 0.013, 0.022, 0.018)
      h.add(eye); this.lids.push(eye)
      const brow = this.add(h, new THREE.CapsuleGeometry(0.013, 0.085, 4, 10), hair, s * 0.15, 0.452, 0.362)
      brow.rotation.z = Math.PI / 2 + s * 0.14
      const glass = this.add(h, new THREE.TorusGeometry(0.105, 0.011, 10, 40), gold, s * 0.145, 0.325, 0.4)
      glass.rotation.y = s * 0.2
      this.add(h, new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff7f7f', transparent: true, opacity: 0.3, depthWrite: false }), s * 0.235, 0.225, 0.325).scale.set(1, 0.65, 0.3)
    }
    this.add(h, new THREE.CylinderGeometry(0.009, 0.009, 0.09, 8), gold, 0, 0.335, 0.41).rotation.z = Math.PI / 2
    const smile = this.add(h, new THREE.TorusGeometry(0.075, 0.011, 8, 24, Math.PI * 0.8), ink, 0, 0.19, 0.372)
    smile.rotation.set(0.1, 0, Math.PI * 1.1)
    // headphones
    const band = this.add(h, new THREE.TorusGeometry(0.465, 0.032, 14, 60, Math.PI), dark, 0, 0.34, -0.03)
    band.rotation.x = -0.08
    for (const s of [-1, 1]) {
      const cup = this.add(h, new THREE.CylinderGeometry(0.135, 0.135, 0.1, 32), dark, s * 0.45, 0.31, -0.02)
      cup.rotation.z = Math.PI / 2
      const light = this.add(h, new THREE.TorusGeometry(0.085, 0.014, 10, 36), new THREE.MeshBasicMaterial({ color: '#5fe6ff', toneMapped: false }), s * 0.505, 0.31, -0.02)
      light.rotation.y = Math.PI / 2
    }
  }

  private makeLamp(dark: THREE.Material, gold: THREE.Material) {
    const g = new THREE.Group()
    g.position.set(-1.16, 1.11, 0.06)
    g.scale.setScalar(0.88)
    this.world.add(g)
    this.add(g, new THREE.CylinderGeometry(0.19, 0.21, 0.05, 32), dark, 0, 0.025, 0)
    g.add(this.limb([[0, 0.05, 0], [-0.12, 0.45, -0.02], [-0.14, 0.72, -0.02]], 0.026, gold), this.limb([[-0.14, 0.72, -0.02], [0.02, 1.02, 0.03], [0.26, 1.14, 0.08]], 0.026, gold))
    const h = this.lampHead
    h.position.set(0.3, 1.13, 0.09)
    h.rotation.z = 0.55
    g.add(h)
    const cone = [[0.05, 0.13], [0.09, 0.1], [0.12, 0.02], [0.24, -0.17]].map(([x, y]) => new THREE.Vector2(x, y))
    const shade = this.add(h, new THREE.LatheGeometry(cone, 40), gold)
    ;(shade.material as THREE.Material).side = THREE.DoubleSide
    this.bulb = new THREE.MeshBasicMaterial({ color: '#fff2c4', toneMapped: false })
    this.add(h, new THREE.SphereGeometry(0.095, 22, 16), this.bulb, 0, -0.08, 0)
    const beam = new THREE.ConeGeometry(0.98, 1.35, 48, 1, true)
    beam.translate(0, -0.675 - 0.12, 0)
    this.beam = new THREE.Mesh(beam, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } },
      vertexShader: 'varying float y; varying vec3 n; varying vec3 v; void main(){ y=-position.y/1.47; vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
      fragmentShader: 'uniform float k; varying float y; varying vec3 n; varying vec3 v; void main(){ float a=pow(1.-y,1.6)*pow(abs(dot(normalize(n),normalize(v))),1.6)*.85*k; gl_FragColor=vec4(1.,.8,.46,a*.8); }',
    }))
    h.add(this.beam)
    this.spot = new THREE.SpotLight('#ffcf85', 26, 7, 0.95, 0.7, 1.6)
    this.spot.position.set(-0.85, 2.35, 0.2)
    this.spot.target.position.set(0.1, 1, 0.3)
    this.spot.castShadow = true
    this.spot.shadow.mapSize.set(1024, 1024); this.spot.shadow.bias = -0.0006; this.spot.shadow.normalBias = 0.03; this.spot.shadow.radius = 5
    this.key.castShadow = true
    this.key.position.set(2.6, 6, 4)
    Object.assign(this.key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2, near: 1, far: 14 })
    this.key.shadow.mapSize.set(1024, 1024); this.key.shadow.bias = -0.0006; this.key.shadow.normalBias = 0.03; this.key.shadow.radius = 6
    // the book lights the face, the stars light the hair
    this.glowLight = new THREE.PointLight('#ffc56e', 2.4, 3, 1.6)
    this.glowLight.position.copy(BOOK).add(new THREE.Vector3(0, 0.38, 0.02))
    const top = new THREE.PointLight('#a98bff', 7, 5, 1.6)
    top.position.set(0, 3.5, 0.4)
    this.world.add(this.spot, this.spot.target, this.glowLight, top)
  }

  private pageTexture() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 176
    const g = c.getContext('2d')!
    g.fillStyle = '#6b58a8'
    for (let i = 0; i < 11; i++) g.fillRect(8 + (i % 4 === 2 ? 16 : 0), 10 + i * 15, 60 + ((i * 37) % 48), 5)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  }

  private makeStars() {
    const mk = (vert: string, n: number, names: string[]) => {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
      for (const a of names) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * 3), 3))
      g.setAttribute('seed', new THREE.BufferAttribute(Float32Array.from({ length: n }, () => Math.random()), 1))
      const m = new THREE.ShaderMaterial({
        vertexShader: vert, fragmentShader: POINT_FRAG, transparent: true, depthWrite: false,
        blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: { m: { value: 1 }, t: { value: 0 }, size: { value: 60 }, still: { value: 0 }, spin: { value: new THREE.Vector2() }, dark: { value: 1 }, power: { value: 1 }, cloud: { value: CLOUD }, book: { value: BOOK } },
      })
      const p = new THREE.Points(g, m)
      p.frustumCulled = false
      p.renderOrder = 8
      this.world.add(p)
      return p
    }
    this.stars = mk(POINT_VERT, this.count, ['from', 'to', 'ca', 'cb'])
    this.rise = mk(RISE_VERT, this.phone ? 150 : 340, [])
  }

  /* ---------- acting ---------- */

  get current() { return this.shape }

  /** let the stars become something else */
  show(id: ShapeId, first = false) {
    if (id === this.shape && !first) return
    this.shape = id
    const a = this.stars.geometry.attributes as Record<string, THREE.BufferAttribute>
    if (first) for (let i = 0; i < this.count; i++) { const s = i * 2.4; a.to.setXYZ(i, Math.cos(s) * 0.2, BOOK.y - CLOUD.y, Math.sin(s) * 0.2); a.cb.setXYZ(i, 1, 0.8, 0.45) }
    // start from wherever each star is heading now
    a.from.copyArray(a.to.array); a.ca.copyArray(a.cb.array)
    const c = new THREE.Color()
    sampleShape(id, this.count, (i, p, color) => { a.to.setXYZ(i, ...p); c.set(color).convertLinearToSRGB(); a.cb.setXYZ(i, c.r, c.g, c.b) })
    for (const n of ['from', 'to', 'ca', 'cb']) a[n].needsUpdate = true
    this.morph = 0
    this.tween(first ? 2600 : 1900, (k) => { this.morph = k; this.stars.material.uniforms.m.value = k }, (t) => t)
    if (!first) this.tween(1100, (k) => { this.page.rotation.z = k * Math.PI; this.page.position.y = 0.09 + Math.sin(k * Math.PI) * 0.02 }).then(() => { this.page.rotation.z = 0; this.invalidate() })
    if (!first) this.tween(900, (k) => { this.glowLight.intensity = this.bookLight * (1 + Math.sin(k * Math.PI) * 1.8) })
  }

  private get bookLight() { return this.theme === 'dark' ? 2.6 : 0.8 }

  toggleLamp() {
    const from = this.lamp, to = from > 0.5 ? 0 : 1
    this.onLamp(!!to)
    this.tween(to ? 420 : 240, (k) => { this.lamp = from + (to - from) * k; if (to && k < 0.7) this.lamp *= Math.random() < 0.35 ? 0.2 : 1; this.lightLamp() }, ease.out)
    this.tween(420, (k) => { this.lampHead.rotation.z = 0.55 + Math.sin(k * Math.PI * 3) * 0.12 * (1 - k) }, (t) => t)
  }
  private lightLamp() {
    if (!this.spot) return
    this.spot.intensity = (this.theme === 'dark' ? 30 : 9) * this.lamp
    this.beam.material.uniforms.k.value = this.lamp * (this.theme === 'dark' ? 1 : 0.55)
    this.bulb.color.set('#8c7f66').lerp(new THREE.Color('#fff2c4'), this.lamp)
    if (this.stars) this.stars.material.uniforms.power.value = this.rise.material.uniforms.power.value = 1.25 - this.lamp * 0.25
  }

  protected themeChanged() {
    if (!this.stars) return
    const night = this.theme === 'dark'
    this.scene.environmentIntensity = night ? 0.24 : 0.75
    this.key.intensity = night ? 0.35 : 1.7
    this.key.color.set(night ? '#8f86ff' : '#fff6e8')
    this.fill.intensity = night ? 0.9 : 0.7
    this.stage[0].color.set(night ? '#2c1f72' : '#c9b8ff')
    this.stage[1].color.set(night ? '#5238c8' : '#a78bff')
    for (const p of [this.stars, this.rise]) p.material.uniforms.dark.value = night ? 1 : 0
    this.glowLight.intensity = this.bookLight
    this.lightLamp()
  }

  private start = { x: 0, y: 0 }
  private down = (e: PointerEvent) => { this.start = { x: e.clientX, y: e.clientY } }
  private tap = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.start.x, e.clientY - this.start.y) > 7) return
    const r = this.box.getBoundingClientRect()
    const p = this.lampHead.getWorldPosition(new THREE.Vector3()).project(this.camera)
    const x = r.left + ((p.x + 1) / 2) * r.width, y = r.top + ((1 - p.y) / 2) * r.height
    if (Math.hypot(e.clientX - x, e.clientY - y) < r.width * 0.11) this.toggleLamp()
    else this.onTap()
  }

  protected spin(now: number) {
    if (!this.at || !this.rise || !this.seen) return false
    const t = now / 1000, dt = Math.min(0.1, t - this.last || 0.016)
    this.last = t
    const pull = 1 - Math.pow(0.02, dt)
    this.at.x += (this.at.tx - this.at.x) * pull
    this.at.y += (this.at.ty - this.at.y) * pull
    this.world.rotation.y = Math.sin(t * 0.32) * 0.09 + this.at.x * 0.26
    this.world.position.y = Math.sin(t * 0.8) * 0.035
    for (const p of [this.stars, this.rise]) { p.material.uniforms.t.value = t; p.material.uniforms.size.value = this.renderer.domElement.height * 0.085 }
    // flat shapes sway, round ones turn
    const flat = this.shape === 'code' || this.shape === 'matrix'
    const u = this.stars.material.uniforms.spin.value as THREE.Vector2
    const goal = flat ? 0.38 + Math.sin(t * 0.7) * 0.4 : Math.sin(t * 0.35) * 1.3
    u.x += (goal - u.x) * pull * 0.6
    // breathing, reading, looking up when something forms
    this.body.position.y = Math.sin(t * 1.5) * 0.012
    const wonder = Math.sin(Math.min(1, this.morph) * Math.PI)
    this.head.rotation.set(0.2 + this.at.y * 0.3 - wonder * 0.5 + Math.sin(t * 0.9) * 0.02, -0.12 + this.at.x * 0.75 + Math.sin(t * 0.55) * 0.08, Math.sin(t * 0.7) * 0.025)
    const blink = t % 3.7 < 0.13 ? 0.1 : 1
    for (const l of this.lids) l.scale.y += (blink - l.scale.y) * 0.6
    this.hand.position.set(Math.sin(t * 7) * 0.012 + Math.sin(t * 0.8) * 0.03, 0, Math.cos(t * 9) * 0.008)
    this.steam.forEach((s, i) => { const k = (t * 0.28 + i / 3) % 1; s.position.set(-0.78 + Math.sin(k * 6 + i) * 0.035, 1.33 + k * 0.42, 0.66); s.scale.setScalar(0.4 + k * 1.1); (s.material as THREE.MeshBasicMaterial).opacity = Math.sin(k * Math.PI) * 0.2 })
    return !this.calm && !document.hidden
  }
  wake() { this.invalidate() }

  dispose() {
    window.removeEventListener('pointermove', this.move)
    this.box.removeEventListener('pointerdown', this.down)
    this.box.removeEventListener('pointerup', this.tap)
    this.watch.disconnect()
    super.dispose()
  }
}

export const nextShape = (id: ShapeId): ShapeId => SHAPES[(SHAPES.findIndex((s) => s.id === id) + 1) % SHAPES.length].id
