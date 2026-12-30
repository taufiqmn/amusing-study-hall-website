// What the stars above the study desk can become. Every shape is a list of points
// (x, y, z) with a colour each, about 1.7 units wide and centred on 0.

export type ShapeId = 'idea' | 'code' | 'stack' | 'data' | 'matrix' | 'cap'
export const SHAPES: { id: ShapeId; label: string }[] = [
  { id: 'idea', label: 'Ideas' }, { id: 'code', label: 'Code' }, { id: 'stack', label: 'Stack' },
  { id: 'data', label: 'Database' }, { id: 'matrix', label: 'Matrix' }, { id: 'cap', label: 'Finish' },
]

type P = [number, number, number]
const V = '#9a78ff', C = '#38cdf0', G = '#ffc04d', R = '#ff6fa5', W = '#fff3cf', B = '#3fd6a4'
const rnd = Math.random
const TAU = Math.PI * 2

const seg = (a: P, b: P, thick = 0.05): P => {
  const t = rnd(), j = () => (rnd() + rnd() - 1) * thick
  return [a[0] + (b[0] - a[0]) * t + j(), a[1] + (b[1] - a[1]) * t + j(), a[2] + (b[2] - a[2]) * t + j()]
}
const ring = (r: number, y: number, thick = 0.02): P => { const a = rnd() * TAU, q = r + (rnd() - 0.5) * thick; return [Math.cos(a) * q, y + (rnd() - 0.5) * thick, Math.sin(a) * q] }
const edge = (w: number, h: number, d: number): P => {
  const s = () => (rnd() < 0.5 ? -0.5 : 0.5), u = rnd() - 0.5, k = rnd() * (w + h + d)
  return k < w ? [u * w, s() * h, s() * d] : k < w + h ? [s() * w, u * h, s() * d] : [s() * w, s() * h, u * d]
}

const DRAW: Record<ShapeId, () => [P, string]> = {
  idea() {
    const k = rnd()
    if (k < 0.56) { // the glass
      const y = 1 - rnd() * 1.72, r = Math.sqrt(Math.max(0, 1 - y * y)), a = rnd() * TAU
      return [[Math.cos(a) * r * 0.62, y * 0.62 + 0.25, Math.sin(a) * r * 0.62], G]
    }
    if (k < 0.66) { const t = rnd(), a = rnd() * TAU, r = 0.43 - t * 0.17; return [[Math.cos(a) * r, -0.2 - t * 0.2, Math.sin(a) * r], G] }
    if (k < 0.8) return [ring(0.25 - 0.03 * Math.floor(rnd() * 2), -0.46 - Math.floor(rnd() * 3) * 0.1), V]
    if (k < 0.92) { const t = rnd() * 2 - 1; return [[t * 0.24, 0.22 + Math.cos(t * 9) * 0.1, (rnd() - 0.5) * 0.03], W] }
    const a = (Math.floor(rnd() * 9) / 8) * Math.PI * 1.24 - Math.PI * 0.12, r = 0.8 + rnd() * 0.18
    return [[Math.cos(a) * r, 0.25 + Math.sin(a) * r, 0], W]
  },
  code() {
    const k = rnd()
    if (k < 0.38) return [rnd() < 0.5 ? seg([-0.42, 0.55, 0], [-0.98, 0, 0]) : seg([-0.98, 0, 0], [-0.42, -0.55, 0]), V]
    if (k < 0.76) return [rnd() < 0.5 ? seg([0.42, 0.55, 0], [0.98, 0, 0]) : seg([0.98, 0, 0], [0.42, -0.55, 0]), C]
    return [seg([-0.18, -0.68, 0], [0.18, 0.68, 0]), G]
  },
  stack() {
    const i = Math.floor(rnd() * 4), [x, y, z] = rnd() < 0.72 ? edge(1.25, 0.32, 0.86) : ([(rnd() - 0.5) * 1.25, 0.16, (rnd() - 0.5) * 0.86] as P)
    return [[x, y - 0.5 + i * 0.4 + (i === 3 ? 0.18 : 0), z], [V, C, B, G][i]]
  },
  data() {
    const i = Math.floor(rnd() * 3), y = -0.52 + i * 0.52, k = rnd(), c = [V, C, B][i]
    if (k < 0.3) return [ring(0.74, y + 0.2), c]
    if (k < 0.55) return [ring(0.74, y - 0.2), c]
    if (k < 0.8) { const a = rnd() * TAU; return [[Math.cos(a) * 0.74, y + (rnd() - 0.5) * 0.4, Math.sin(a) * 0.74], c] }
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.74
    return [[Math.cos(a) * r, y + 0.2, Math.sin(a) * r], c]
  },
  matrix() {
    if (rnd() < 0.24) {
      const s = rnd() < 0.5 ? -1 : 1, k = rnd()
      return [k < 0.7 ? seg([s * 0.98, -0.82, 0], [s * 0.98, 0.82, 0], 0.03) : seg([s * 0.98, k < 0.85 ? 0.82 : -0.82, 0], [s * 0.78, k < 0.85 ? 0.82 : -0.82, 0], 0.03), W]
    }
    const r = Math.floor(rnd() * 3), c = Math.floor(rnd() * 3), z = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - z * z) * 0.17
    return [[(c - 1) * 0.54 + Math.cos(a) * q, (1 - r) * 0.54 + Math.sin(a) * q, z * 0.17], r === c ? G : V]
  },
  cap() {
    const k = rnd()
    if (k < 0.56) { // the board
      const q = 0.86, a = rnd() * 2 - 1, b = rnd() < 0.5 ? rnd() * 2 - 1 : rnd() < 0.5 ? -1 : 1
      const [x, z] = rnd() < 0.5 ? [a, b] : [b, a]
      return [[((x - z) * q) / 1.42, 0.34 + (rnd() - 0.5) * 0.04, ((x + z) * q) / 1.42], V]
    }
    if (k < 0.8) { const a = rnd() * TAU; return [[Math.cos(a) * 0.5, 0.28 - rnd() * 0.45, Math.sin(a) * 0.5], C] }
    if (k < 0.86) { const a = rnd() * TAU, r = rnd() * 0.07; return [[Math.cos(a) * r, 0.4, Math.sin(a) * r], G] }
    if (k < 0.94) return [rnd() < 0.5 ? seg([0, 0.38, 0], [0.82, 0.36, 0.5], 0.02) : seg([0.82, 0.36, 0.5], [0.85, -0.22, 0.52], 0.02), G]
    return [[0.85 + (rnd() - 0.5) * 0.12, -0.32 + (rnd() - 0.5) * 0.24, 0.52 + (rnd() - 0.5) * 0.12], R]
  },
}

export function sampleShape(id: ShapeId, n: number, put: (i: number, p: P, color: string) => void) {
  for (let i = 0; i < n; i++) { const [p, c] = DRAW[id](); put(i, p, c) }
}
