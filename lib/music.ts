// Soft study music, made by the browser itself: electric piano, bass, a quiet beat and
// a little vinyl dust. No audio file, so nothing to download and nobody's copyright.

const BEAT = 60 / 74, BAR = BEAT * 4
// two eight-bar loops: bass note, then the chord
const CHORDS: [number, number[]][][] = [
  [[38, [53, 57, 60, 64]], [43, [53, 57, 59, 64]], [36, [52, 55, 59, 62]], [45, [52, 55, 60, 64]], [41, [52, 57, 60, 64]], [40, [50, 55, 59, 62]], [38, [53, 57, 60, 64]], [43, [53, 57, 60, 62]]],
  [[41, [52, 57, 60, 67]], [40, [50, 55, 59, 67]], [45, [52, 55, 60, 64]], [45, [52, 55, 59, 64]], [38, [53, 57, 60, 65]], [43, [53, 57, 59, 65]], [36, [52, 55, 59, 64]], [36, [52, 55, 59, 62]]],
]
const TUNE = [72, 74, 76, 79, 81, 84]
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12)

export type Band = { play: (bar: number, at: number) => void; master: GainNode }

/** builds the instruments on any audio context, so a test can record them too */
export function makeBand(ctx: BaseAudioContext, random: () => number = Math.random): Band {
  const master = ctx.createGain(); master.gain.value = 0
  const squeeze = ctx.createDynamicsCompressor(); squeeze.threshold.value = -20; squeeze.ratio.value = 3
  master.connect(squeeze).connect(ctx.destination)
  const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 3200
  warm.connect(master)

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = noise.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = random() * 2 - 1
  const room = ctx.createConvolver(), hall = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate)
  for (let c = 0; c < 2; c++) { const d = hall.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (random() * 2 - 1) * (1 - i / d.length) ** 3 }
  room.buffer = hall
  const wet = ctx.createGain(); wet.gain.value = 0.34
  room.connect(wet).connect(warm)

  const env = (g: AudioParam, at: number, peak: number, attack: number, fall: number) => {
    g.setValueAtTime(0.0001, at); g.exponentialRampToValueAtTime(peak, at + attack); g.exponentialRampToValueAtTime(0.0001, at + attack + fall)
  }
  const keys = (note: number, at: number, loud: number, len: number, side = 0) => {
    const f = hz(note), out = ctx.createGain(), car = ctx.createOscillator(), mod = ctx.createOscillator(), depth = ctx.createGain(), pan = ctx.createStereoPanner()
    car.frequency.value = f; car.detune.value = (random() - 0.5) * 9
    mod.frequency.value = f * 2; depth.gain.setValueAtTime(f * 1.1, at); depth.gain.exponentialRampToValueAtTime(f * 0.05, at + 0.5)
    mod.connect(depth).connect(car.frequency)
    env(out.gain, at, loud, 0.012, len); pan.pan.value = side
    car.connect(out).connect(pan); pan.connect(warm); pan.connect(room)
    for (const o of [car, mod]) { o.start(at); o.stop(at + len + 0.1) }
  }
  const low = (note: number, at: number, len: number) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(note)
    env(g.gain, at, 0.2, 0.03, len); o.connect(g).connect(warm); o.start(at); o.stop(at + len + 0.1)
  }
  const kick = (at: number) => {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.setValueAtTime(115, at); o.frequency.exponentialRampToValueAtTime(44, at + 0.13)
    env(g.gain, at, 0.26, 0.005, 0.24); o.connect(g).connect(master); o.start(at); o.stop(at + 0.4)
  }
  const brush = (at: number, freq: number, loud: number, len: number) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8
    env(g.gain, at, loud, 0.004, len); s.connect(f).connect(g).connect(warm); s.start(at, random()); s.stop(at + len + 0.1)
  }
  // vinyl dust, very quiet
  const dust = ctx.createBufferSource(), df = ctx.createBiquadFilter(), dg = ctx.createGain()
  dust.buffer = noise; dust.loop = true; df.type = 'lowpass'; df.frequency.value = 900; dg.gain.value = 0.006
  dust.connect(df).connect(dg).connect(master); dust.start()

  let last = 2
  return {
    master,
    play(bar, at) {
      const part = CHORDS[Math.floor(bar / 16) % 2], [bass, chord] = part[bar % 8]
      chord.forEach((n, i) => keys(n, at + i * 0.018 + 0.004, 0.062, BAR * 0.95, (i - 1.5) * 0.25))
      if (random() < 0.6) chord.slice(1).forEach((n, i) => keys(n, at + BEAT * 2.5 + i * 0.014, 0.034, BEAT * 1.4, (i - 1) * 0.3))
      low(bass, at, BEAT * 1.7); low(bass + (random() < 0.3 ? 7 : 0), at + BEAT * 2.5, BEAT * 1.3)
      if (bar % 32 >= 4) { // the beat joins after four bars
        kick(at); kick(at + BEAT * 2.5)
        brush(at + BEAT, 1700, 0.07, 0.16); brush(at + BEAT * 3, 1700, 0.07, 0.16)
        for (let i = 0; i < 8; i++) brush(at + BEAT * (i / 2 + (i % 2 ? 0.08 : 0)), 7600, i % 2 ? 0.016 : 0.026, 0.045)
      }
      if (bar % 8 !== 7) for (let i = 0; i < 4; i++) if (random() < 0.42) { // a tune that never repeats
        last = Math.max(0, Math.min(TUNE.length - 1, last + Math.floor(random() * 3) - 1))
        keys(TUNE[last], at + BEAT * (i + (random() < 0.4 ? 0.58 : 0)), 0.04, BEAT * 1.9, random() * 0.6 - 0.3)
      }
    },
  }
}

/* ---------- on and off, for the button ---------- */

const KEY = 'ash-music'
let ctx: AudioContext | null = null, band: Band | null = null, timer = 0, bar = 0, next = 0, on = false
const ears = new Set<() => void>()
const tell = () => ears.forEach((f) => f())
export const musicOn = () => on
export const onMusic = (f: () => void) => { ears.add(f); return () => { ears.delete(f) } }

const ahead = () => { if (!ctx || !band) return; while (next < ctx.currentTime + BAR * 1.6) { band.play(bar++, next); next += BAR } }

export async function setMusic(want: boolean) {
  try { localStorage.setItem(KEY, want ? 'on' : 'off') } catch {}
  if (want === on) return
  on = want; tell()
  if (want) {
    try {
      if (!ctx) { ctx = new AudioContext(); band = makeBand(ctx) }
      await ctx.resume()
      if (!on) return
      next = Math.max(next, ctx.currentTime + 0.08)
      ahead(); clearInterval(timer); timer = window.setInterval(ahead, 900)
      band!.master.gain.cancelScheduledValues(ctx.currentTime); band!.master.gain.setTargetAtTime(1.5, ctx.currentTime, 0.5)
    } catch { on = false; tell() }
  } else if (ctx && band) {
    const c = ctx
    clearInterval(timer)
    band.master.gain.cancelScheduledValues(c.currentTime); band.master.gain.setTargetAtTime(0, c.currentTime, 0.18)
    setTimeout(() => { if (!on) void c.suspend() }, 1100)
  }
}
/** somebody who left the music on gets it back at their first click (browsers need one) */
export function resumeMusic() {
  let was = false
  try { was = localStorage.getItem(KEY) === 'on' } catch {}
  if (!was || on) return () => {}
  const go = (e: Event) => { off(); if (!(e.target as HTMLElement)?.closest?.('[data-music]')) void setMusic(true) }
  const off = () => window.removeEventListener('click', go, true)
  window.addEventListener('click', go, true)
  return off
}
