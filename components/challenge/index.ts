import { bubble, insertion, merge, quick, selection } from './sorts'
import { array, circular, hanoi, queue, search, stack } from './boxes'
import { huffman, linked, postfix, queens } from './trees'
import type { Sim } from './engine'

/** which "Try it yourself" belongs to which tool on /tools */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- every world has its own kind of state
export const SIMS: Record<string, Sim<any>[]> = {
  stack: [stack], queue: [queue], 'circular-queue': [circular], array: [array], 'linked-list': [linked],
  sorting: [bubble, selection, insertion, quick, merge], search: [search], hanoi: [hanoi], 'n-queens': [queens], huffman: [huffman], 'infix-postfix': [postfix],
}
