'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/lib/theme-context'
import styles from './Glass.module.css'

// Flowing ribbons behind every page. They drift slowly, lean toward the pointer
// and move a little when you scroll. Two small shaders, no library.
//
// The ribbons are drawn by thousands of small lights.
// They step aside for the pointer, and a click sends a wave of light through them.
//
// It is polite: 30 frames a second at most, stops in a hidden tab, stands still for
// people who prefer less motion, and freezes by itself on a slow device.
// Without WebGL, the soft CSS light in Glass.module.css is shown.

const FRAG = `precision highp float;
uniform vec2 res, mouse; uniform float t, scroll, dark, calm, star;
vec3 pick(float k, vec3 a, vec3 b, vec3 c, vec3 d){ return k<.5?a:k<1.5?b:k<2.5?c:d; }
void main(){
  vec2 uv = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y)/res;
  float px = 1.0/res.y;
  float solid = 1.-star;
  float g = uv.x*.55+uv.y*.45;
  vec3 light = g<.5 ? mix(vec3(.914,.886,1.),vec3(.969,.957,1.),g*2.) : mix(vec3(.969,.957,1.),vec3(.85,.953,.984),g*2.-1.);
  vec3 night = g<.5 ? mix(vec3(.086,.051,.22),vec3(.043,.031,.125),g*2.) : mix(vec3(.043,.031,.125),vec3(.027,.133,.18),g*2.-1.);
  vec3 bg = mix(light,night,dark), col = bg;
  for(int i=0;i<4;i++){
    float k=float(i);
    float y0=.30+k*.17-scroll*(.05+k*.03);
    float amp=.15-k*.012, th0=.2-k*.02;
    float near=exp(-pow((uv.x-mouse.x)*3.2,2.));
    float f=y0+sin(uv.x*4.4+k*1.05+t*(.13+k*.025))*amp+sin(uv.x*2.1-t*.09+k)*.035-uv.x*.16;
    f+=near*clamp(mouse.y-y0,-.4,.4)*.16;
    float th=th0*(.55+.45*sin(uv.x*3.+k+t*.11));
    float d=uv.y-f;
    vec3 a=pick(k,vec3(.80,.74,1.),vec3(.72,.63,1.),vec3(.65,.91,.97),vec3(1.,.88,.65));
    vec3 b=pick(k,vec3(.66,.545,1.),vec3(.56,.42,.98),vec3(.345,.77,.886),vec3(1.,.74,.4));
    vec3 an=pick(k,vec3(.357,.184,.816),vec3(.478,.282,.94),vec3(.059,.525,.678),vec3(.77,.48,.086));
    vec3 bn=pick(k,vec3(.169,.078,.47),vec3(.227,.11,.61),vec3(.03,.25,.39),vec3(.43,.185,.24));
    float m=.5+.5*sin(uv.x*3.6+uv.y*2.+k*2.+t*.12);
    vec3 c=mix(mix(a,b,m),mix(an,bn,m),dark);
    c+= (1.-smoothstep(0.,max(th,.01),d))*mix(.05,.07,dark);
    float under=smoothstep(th+.075,th,d)*step(th,d);
    col=mix(col,col*mix(vec3(.83,.79,.95),vec3(.35),dark),under*.55*solid);
    float mist=step(0.,d)*exp(-d/(th*.55+.012))+step(d,0.)*exp(d*26.)*.5;
    col=mix(col,c,mist*star*mix(.26,.42,dark));
    float inside=smoothstep(-px,px,d)*smoothstep(-px,px,th-d);
    col=mix(col,c,inside*solid);
    float edge=1.-smoothstep(px*.8,px*2.4,abs(d));
    col=mix(col,vec3(1.),edge*mix(.85,.26,dark)*step(.004,th)*mix(1.,.0,star));
  }
  gl_FragColor=vec4(mix(col,bg,calm),1.);
}`

// the same curve as above, so the stars land exactly where the ribbons are
const STAR_VERT = `precision highp float;
attribute vec4 a; uniform vec2 res, mouse; uniform float t, scroll, dark, star, dpr, calm; uniform vec3 wave;
varying vec4 vc; varying float big;
vec3 pick(float k, vec3 a, vec3 b, vec3 c, vec3 d){ return k<.5?a:k<1.5?b:k<2.5?c:d; }
void main(){
  float k=a.z, r=a.w, r2=fract(r*57.31), r3=fract(r*913.7);
  float x=fract(a.x+t*(.0025+r2*.007))*1.12-.06;
  vec2 p; float lit; vec3 c;
  if(k<0.){ // the far sky
    p=vec2(x, fract(a.y-scroll*.04)); lit=.25+.5*r3; c=mix(vec3(.45,.36,.85),vec3(.82,.84,1.),dark);
  } else {
    float y0=.30+k*.17-scroll*(.05+k*.03), amp=.15-k*.012, th0=.2-k*.02;
    float near=exp(-pow((x-mouse.x)*3.2,2.));
    float f=y0+sin(x*4.4+k*1.05+t*(.13+k*.025))*amp+sin(x*2.1-t*.09+k)*.035-x*.16;
    f+=near*clamp(mouse.y-y0,-.4,.4)*.16;
    float th=th0*(.55+.45*sin(x*3.+k+t*.11));
    float v=pow(a.y,2.1);                      // crowded at the crest, thin below
    float d=v*max(th,.012)*1.12+(r2-.5)*.007;
    if(r3>.93) d-=pow(r2,3.)*.09;             // a few escape upward
    p=vec2(x,f+d+sin(t*(.4+r2)+r*40.)*.0022);
    lit=mix(1.15,.34,pow(a.y,.8));
    vec3 l1=pick(k,vec3(.42,.2,.9),vec3(.36,.14,.84),vec3(.0,.47,.64),vec3(.78,.42,.0));
    vec3 l2=pick(k,vec3(.55,.36,1.),vec3(.62,.3,.95),vec3(.1,.62,.8),vec3(.93,.56,.05));
    vec3 n1=pick(k,vec3(.66,.5,1.),vec3(.8,.62,1.),vec3(.42,.88,1.),vec3(1.,.77,.36));
    vec3 n2=pick(k,vec3(.42,.26,.98),vec3(.55,.35,1.),vec3(.1,.6,.88),vec3(.95,.5,.2));
    c=mix(mix(l1,l2,r2),mix(n1,n2,a.y),dark);
    c=mix(c,vec3(1.),dark*smoothstep(.12,.0,a.y)*.65);
  }
  vec2 asp=vec2(res.x/res.y,1.);
  vec2 q=(p-mouse)*asp; float m=length(q)+1e-4;
  float push=exp(-m*m*46.);
  p+=q/m/asp*push*.055; lit+=push*.9;
  vec2 w=(p-wave.xy)*asp; float wd=length(w)+1e-4;
  float ring=exp(-pow((wd-wave.z*.85)*11.,2.))*exp(-wave.z*1.5)*step(0.,wave.z);
  p+=w/wd/asp*ring*.035; lit+=ring*2.2;
  float tw=.62+.38*sin(t*(.9+r3*2.6)+r*99.);
  big=smoothstep(.965,1.,r3);
  gl_PointSize=(1.25+r2*1.15+big*13.+ring*2.+push*1.5)*dpr;
  float al=lit*tw*star*mix(.72,.8,dark)*(1.-calm*1.1); // quieter where people read
  vc=vec4(c,al);
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
}`
const STAR_FRAG = `precision highp float; uniform float dark; varying vec4 vc; varying float big;
void main(){
  vec2 p=gl_PointCoord-.5; float r=length(p);
  float dotty=smoothstep(.5,.12,r);
  float flare=exp(-r*r*90.)+(exp(-abs(p.x)*46.-abs(p.y)*7.)+exp(-abs(p.y)*46.-abs(p.x)*7.))*.6*smoothstep(.5,.1,r)+exp(-r*9.)*.22*smoothstep(.5,.2,r);
  float a=clamp(mix(dotty,flare,step(.01,big))*vc.a,0.,1.);
  vec3 c=mix(vc.rgb,vec3(1.),dark*step(.01,big)*exp(-r*r*70.));
  gl_FragColor=vec4(c*a,a*(1.-dark)); // light adds up at night, and is ink by day
}`

export default function Ribbons({ calm = 0, stars = true }: { calm?: number; /** false = solid ribbons */ stars?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const want = useRef({ dark: 0, calm, star: stars ? 1 : 0 })
  const wake = useRef<() => void>(() => {})

  useEffect(() => { want.current = { dark: theme === 'dark' ? 1 : 0, calm, star: stars ? 1 : 0 }; wake.current() }, [theme, calm, stars])

  useEffect(() => {
    const el = ref.current
    const gl = el?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!el || !gl) return
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const program = (vert: string, frag: string, data: Float32Array, size: number) => {
      const p = gl.createProgram()!
      gl.attachShader(p, make(gl.VERTEX_SHADER, vert))
      gl.attachShader(p, make(gl.FRAGMENT_SHADER, frag))
      gl.bindAttribLocation(p, 0, 'a')
      gl.linkProgram(p)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null
      const buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      const u: Record<string, WebGLUniformLocation | null> = {}
      for (const n of ['res', 'mouse', 't', 'scroll', 'dark', 'calm', 'star', 'dpr', 'wave']) u[n] = gl.getUniformLocation(p, n)
      return { p, u, use() { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0) } }
    }
    gl.enableVertexAttribArray(0)
    const sheet = program('attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FRAG, new Float32Array([-1, -1, 3, -1, -1, 3]), 2)
    if (!sheet) return

    // one row per star: place along the ribbon, place across it, which ribbon, luck
    const small = window.innerWidth < 760
    const far = small ? 260 : 700, many = (small ? 9000 : 24000) + far
    const seeds = new Float32Array(many * 4)
    for (let i = 0; i < many; i++) seeds.set([Math.random(), Math.random(), i < far ? -1 : i % 4, Math.random()], i * 4)
    const sky = program(STAR_VERT, STAR_FRAG, seeds, 4)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    let still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, t = 0, slow = 0, count = 0
    const now = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, dark: want.current.dark, calm: want.current.calm, star: want.current.star, scroll: 0 }
    const wave = { x: 0, y: 0, age: 9 }

    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 1.5)
      el.width = Math.round(el.clientWidth * r); el.height = Math.round(el.clientHeight * r)
      gl.viewport(0, 0, el.width, el.height)
    }
    const paint = () => {
      const both = (u: Record<string, WebGLUniformLocation | null>) => {
        gl.uniform2f(u.res, el.width, el.height); gl.uniform2f(u.mouse, now.x, now.y); gl.uniform1f(u.t, t)
        gl.uniform1f(u.scroll, now.scroll); gl.uniform1f(u.dark, now.dark); gl.uniform1f(u.star, sky ? now.star : 0)
      }
      gl.disable(gl.BLEND)
      sheet.use(); both(sheet.u); gl.uniform1f(sheet.u.calm, now.calm)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!sky || now.star < 0.01) return
      gl.enable(gl.BLEND)
      sky.use(); both(sky.u)
      gl.uniform1f(sky.u.calm, now.calm); gl.uniform1f(sky.u.dpr, el.width / Math.max(1, el.clientWidth)); gl.uniform3f(sky.u.wave, wave.x, wave.y, wave.age)
      gl.drawArrays(gl.POINTS, 0, many)
    }
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame)
      const gap = ms - last
      if (gap < 31) return
      last = ms
      // a device that can't keep up gets a still picture and a cool battery
      if (count < 90 && gap < 1000) { count++; if (gap > 70) slow++; if (slow > 30) { still = true; draw(); return } }
      const dt = Math.min(gap, 100) / 1000
      t += dt
      wave.age += dt
      const ease = 1 - Math.pow(0.04, dt)
      now.x += (now.tx - now.x) * ease; now.y += (now.ty - now.y) * ease
      now.dark += (want.current.dark - now.dark) * ease * 1.6
      now.calm += (want.current.calm - now.calm) * ease
      now.star += (want.current.star - now.star) * ease * 0.7
      now.scroll += (Math.min(window.scrollY / window.innerHeight, 6) - now.scroll) * ease
      paint()
    }
    const draw = () => {
      cancelAnimationFrame(raf)
      if (still || document.hidden) { now.dark = want.current.dark; now.calm = want.current.calm; now.star = want.current.star; paint() }
      else { last = 0; raf = requestAnimationFrame(frame) }
    }
    const move = (e: PointerEvent) => { now.tx = e.clientX / window.innerWidth; now.ty = e.clientY / window.innerHeight }
    const press = (e: PointerEvent) => { wave.x = e.clientX / window.innerWidth; wave.y = e.clientY / window.innerHeight; wave.age = 0 }
    const resize = () => { size(); paint() }

    size(); draw()
    el.dataset.on = 'true'
    wake.current = () => { if (still) draw() }
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', press, { passive: true })
    document.addEventListener('visibilitychange', draw)
    return () => {
      cancelAnimationFrame(raf)
      wake.current = () => {}
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', press)
      document.removeEventListener('visibilitychange', draw)
    }
  }, [])

  return <canvas ref={ref} className={styles.ribbons} aria-hidden="true" />
}
