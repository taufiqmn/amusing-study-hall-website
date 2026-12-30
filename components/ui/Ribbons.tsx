'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/lib/theme-context'
import styles from './Glass.module.css'

// Flowing ribbons behind every page. They drift slowly, lean toward the pointer
// and move a little when you scroll. One small shader, no library.
//
// It is polite: 30 frames a second at most, stops in a hidden tab, stands still for
// people who prefer less motion, and freezes by itself on a slow device.
// Without WebGL, the soft CSS light in Glass.module.css is shown.

const FRAG = `precision highp float;
uniform vec2 res, mouse; uniform float t, scroll, dark, calm;
vec3 pick(float k, vec3 a, vec3 b, vec3 c, vec3 d){ return k<.5?a:k<1.5?b:k<2.5?c:d; }
void main(){
  vec2 uv = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y)/res;
  float px = 1.0/res.y;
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
    col=mix(col,col*mix(vec3(.83,.79,.95),vec3(.35),dark),under*.55);
    float inside=smoothstep(-px,px,d)*smoothstep(-px,px,th-d);
    col=mix(col,c,inside);
    float edge=1.-smoothstep(px*.8,px*2.4,abs(d));
    col=mix(col,vec3(1.),edge*mix(.85,.26,dark)*step(.004,th));
  }
  gl_FragColor=vec4(mix(col,bg,calm),1.);
}`

export default function Ribbons({ calm = 0 }: { calm?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const want = useRef({ dark: 0, calm })
  const wake = useRef<() => void>(() => {})

  useEffect(() => { want.current = { dark: theme === 'dark' ? 1 : 0, calm }; wake.current() }, [theme, calm])

  useEffect(() => {
    const el = ref.current
    const gl = el?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!el || !gl) return
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const p = gl.createProgram()!
    gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return
    gl.useProgram(p)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.bindAttribLocation(p, 0, 'a')
    gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(p, n)
    const U = { res: u('res'), mouse: u('mouse'), t: u('t'), scroll: u('scroll'), dark: u('dark'), calm: u('calm') }

    let still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, t = 0, slow = 0, count = 0
    const now = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, dark: want.current.dark, calm: want.current.calm, scroll: 0 }

    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 1.5)
      el.width = Math.round(el.clientWidth * r); el.height = Math.round(el.clientHeight * r)
      gl.viewport(0, 0, el.width, el.height)
    }
    const paint = () => {
      gl.uniform2f(U.res, el.width, el.height); gl.uniform2f(U.mouse, now.x, now.y); gl.uniform1f(U.t, t)
      gl.uniform1f(U.scroll, now.scroll); gl.uniform1f(U.dark, now.dark); gl.uniform1f(U.calm, now.calm)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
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
      const ease = 1 - Math.pow(0.04, dt)
      now.x += (now.tx - now.x) * ease; now.y += (now.ty - now.y) * ease
      now.dark += (want.current.dark - now.dark) * ease * 1.6
      now.calm += (want.current.calm - now.calm) * ease
      now.scroll += (Math.min(window.scrollY / window.innerHeight, 6) - now.scroll) * ease
      paint()
    }
    const draw = () => {
      cancelAnimationFrame(raf)
      if (still || document.hidden) { now.dark = want.current.dark; now.calm = want.current.calm; paint() }
      else { last = 0; raf = requestAnimationFrame(frame) }
    }
    const move = (e: PointerEvent) => { now.tx = e.clientX / window.innerWidth; now.ty = e.clientY / window.innerHeight }
    const resize = () => { size(); paint() }

    size(); draw()
    el.dataset.on = 'true'
    wake.current = () => { if (still) draw() }
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('visibilitychange', draw)
    return () => {
      cancelAnimationFrame(raf)
      wake.current = () => {}
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', draw)
    }
  }, [])

  return <canvas ref={ref} className={styles.ribbons} aria-hidden="true" />
}
