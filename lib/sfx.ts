// Small sounds for the tools, made by the browser itself like the music: pick up, drop, link,
// wrong, skip, win. They have their own switch, so music and sounds can be on or off alone.

export type Sound = 'tap' | 'tick' | 'pick' | 'drop' | 'link' | 'good' | 'wrong' | 'skip' | 'win' | 'end'
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12)
// the notes of the study music, so a good run of moves climbs up in tune with it
const SCALE = [62, 64, 67, 69, 72, 74, 76, 79, 81, 84]

/** builds the sounds on any audio context, so a test can record them too */
export function makeSounds(ctx: BaseAudioContext) {
  const out = ctx.createGain(); out.gain.value = 0.9
  const squeeze = ctx.createDynamicsCompressor(); squeeze.threshold.value = -14; squeeze.ratio.value = 4
  out.connect(squeeze).connect(ctx.destination)
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = hiss.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const env = (g: AudioParam, at: number, loud: number, len: number, rise = 0.004) => { g.setValueAtTime(0.0001, at); g.exponentialRampToValueAtTime(loud, at + rise); g.exponentialRampToValueAtTime(0.0001, at + rise + len) }
  const tone = (from: number, to: number, at: number, loud: number, len: number, type: OscillatorType = 'sine') => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type
    o.frequency.setValueAtTime(from, at); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + len * 0.8)
    env(g.gain, at, loud, len); o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.05)
  }
  /** a soft bell */
  const bell = (note: number, at: number, loud: number, len: number) => { tone(hz(note), hz(note), at, loud, len); tone(hz(note) * 3, hz(note) * 3, at, loud * 0.16, len * 0.35) }
  const air = (from: number, to: number, at: number, loud: number, len: number) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; f.type = 'bandpass'; f.Q.value = 1.1
    f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len)
    env(g.gain, at, loud, len, len * 0.3); s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + len * 1.4 + 0.05)
  }
  return (name: Sound, n = 0, at = ctx.currentTime + 0.005) => {
    const note = SCALE[Math.min(SCALE.length - 1, Math.max(0, n))]
    if (name === 'tap') tone(520, 400, at, 0.3, 0.05, 'triangle')
    if (name === 'tick') tone(880, 760, at, 0.2, 0.05)
    if (name === 'pick') tone(330, 620, at, 0.4, 0.09)
    if (name === 'drop') { tone(210, 88, at, 0.55, 0.13); air(1500, 700, at, 0.16, 0.045); bell(note, at + 0.035, 0.28, 0.45) }
    if (name === 'link') { air(700, 2600, at, 0.12, 0.12); bell(note, at + 0.07, 0.2, 0.4); bell(note + 7, at + 0.12, 0.1, 0.35) }
    if (name === 'good') bell(note, at, 0.42, 0.45)
    if (name === 'wrong') { tone(196, 185, at, 0.24, 0.16, 'triangle'); tone(155, 139, at + 0.13, 0.26, 0.26, 'triangle') }
    if (name === 'skip') { air(500, 3200, at, 0.5, 0.17); tone(440, 660, at + 0.03, 0.18, 0.13) }
    if (name === 'end') { bell(67, at, 0.2, 0.5); bell(72, at + 0.16, 0.2, 0.8) }
    if (name === 'win') { [72, 76, 79, 84].forEach((m, i) => bell(m, at + i * 0.1, 0.23, 0.6)); [60, 67, 76].forEach((m) => bell(m, at + 0.42, 0.13, 1.3)); [91, 96, 100, 103].forEach((m, i) => bell(m, at + 0.5 + i * 0.07, 0.05, 0.35)) }
  }
}

/* ---------- on and off, for the button ---------- */
const KEY = 'ash-sounds'
let play: ReturnType<typeof makeSounds> | null = null, ctx: AudioContext | null = null, on = true, read = false
const ears = new Set<() => void>(), last: Partial<Record<Sound, number>> = {}
export const soundsOn = () => { if (!read && typeof window !== 'undefined') { read = true; try { on = localStorage.getItem(KEY) !== 'off' } catch {} } return on }
export const onSounds = (f: () => void) => { ears.add(f); return () => { ears.delete(f) } }
export function setSounds(want: boolean) { soundsOn(); on = want; try { localStorage.setItem(KEY, want ? 'on' : 'off') } catch {} ears.forEach((f) => f()); if (want) sfx('good', 4) }

/** sfx('drop', 3): n makes the note higher, for a run of right moves */
export function sfx(name: Sound, n = 0) {
  if (typeof window === 'undefined' || !soundsOn()) return
  const now = performance.now(); if (now - (last[name] ?? -999) < 45) return
  last[name] = now
  try {
    if (!ctx) { ctx = new AudioContext(); play = makeSounds(ctx) }
    if (ctx.state !== 'running') void ctx.resume().then(() => play!(name, n))
    else play!(name, n)
  } catch { /* a browser without sound still plays the game */ }
}
