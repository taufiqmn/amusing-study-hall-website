import type { ThemeName } from '@/components/interactive/ds/GlassScene'
import { SORTED_NUMS, freshList, hanoiSteps, items, listOp, searchSteps, type Step } from '@/components/interactive/ds/basics'
import { record } from '@/components/interactive/ds/sorts'

// The little shows on the home page. Same scenes as the real tools, running by themselves.

type Beat = { say: string; ms: number; run: () => Promise<unknown> }
type Stage = { setTheme(t: ThemeName): void; dispose(): void }
export type Show = { scene: Stage; beats: Beat[] }
export type Demo = { slug: string; name: string; hook: string; build: (el: HTMLElement, theme: ThemeName) => Promise<Show> }

const film = <F extends Step>(scene: Stage & { show(f: F, ms: number): Promise<void> }, frames: F[]): Show => ({
  scene, beats: frames.map((f) => ({ say: f.say, ms: f.kind === 'move' ? 1050 : f.kind === 'good' ? 1300 : 900, run: () => scene.show(f, f.kind === 'move' ? 720 : 420) })),
})

export const DEMOS: Demo[] = [
  { slug: 'sorting', name: 'Sorting', hook: 'Five ways to put numbers in order', build: async (el, theme) => {
    const { SortScene } = await import('@/components/interactive/ds/SortScene'), nums = [38, 72, 15, 90, 27, 51], frames = record('quick', nums), scene = new SortScene(el, theme)
    scene.load(nums, 'quick', frames[0])
    return film(scene, frames.slice(1))
  } },
  { slug: 'hanoi', name: 'Tower of Hanoi', hook: 'A function that calls itself', build: async (el, theme) => {
    const { HanoiScene } = await import('@/components/interactive/ds/HanoiScene')
    return film(new HanoiScene(el, theme), hanoiSteps(3).filter((f, i) => i === 0 || f.kind !== 'info'))
  } },
  { slug: 'circular-queue', name: 'Circular queue', hook: 'Where the end meets the start', build: async (el, theme) => {
    const { RingScene } = await import('@/components/interactive/ds/RingScene'), s = new RingScene(el, theme, 5), beats: Beat[] = []
    const add = (v: number, i: number) => beats.push(
      { say: i === 0 && v > 50 ? 'After the last place comes place 0 again.' : `${v} joins the queue.`, ms: 700, run: async () => { await s.carry(v); await s.movePointer('rear', i) } },
      { say: `${v} takes place ${i}.`, ms: 500, run: () => s.enter(i) })
    s.setSpeed(1.5)
    add(10, 0); beats.splice(1, 0, { say: 'front waits at the first one.', ms: 300, run: () => s.movePointer('front', 0) })
    for (let i = 1; i < 5; i++) add((i + 1) * 10, i)
    beats.push({ say: 'The first in line leaves first.', ms: 800, run: () => s.leave(0) }, { say: 'front steps to the next one.', ms: 500, run: () => s.movePointer('front', 1) })
    add(60, 0)
    return { scene: s, beats }
  } },
  { slug: 'linked-list', name: 'Linked list', hook: 'Turn every arrow around', build: async (el, theme) => {
    const { ListScene } = await import('@/components/interactive/ds/ListScene'), list = freshList([12, 35, 58, 81])
    return film(new ListScene(el, theme), [list, ...listOp('reverse', list, 0)])
  } },
  { slug: 'search', name: 'Search race', hook: 'Find 1 in 1,000,000 with 20 looks', build: async (el, theme) => {
    const { RowScene } = await import('@/components/interactive/ds/RowScene')
    return film(new RowScene(el, theme), searchSteps('binary', SORTED_NUMS, 25, items(SORTED_NUMS)))
  } },
]
