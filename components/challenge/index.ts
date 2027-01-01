import { bubble, insertion, merge, quick, selection } from './sorts'
import { array, circular, hanoi, queue, search, stack } from './boxes'
import { queens } from './queens'
import { listGames } from './lists'
import { arrayGames } from './arrays'
import { brackets, passBall, reverseWord } from './words'
import { huffman, linked, postfix } from './trees'
import { bfs, dfs, dijkstra, kruskal, prim, topo } from './graphs'
import { bstDelete, bstInsert, heapInsert, heapRemove, treeWalk } from './nodes'
import { activity, coinDP, doubly, greedyCoins, hashChain, hashProbe, knapsack, lcs } from './tables'
import type { Sim } from './engine'

/** which "Try it yourself" belongs to which tool on /tools */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- every world has its own kind of state
export const SIMS: Record<string, Sim<any>[]> = {
  stack: [stack, brackets, reverseWord], queue: [queue, passBall], 'circular-queue': [circular], array: [array, ...arrayGames], 'linked-list': [listGames[0], linked, ...listGames.slice(1)],
  sorting: [bubble, selection, insertion, quick, merge], search: [search], hanoi: [hanoi], 'n-queens': [queens], huffman: [huffman], 'infix-postfix': [postfix],
  'doubly-linked-list': [doubly], bst: [bstInsert, bstDelete, treeWalk], heap: [heapInsert, heapRemove], 'hash-table': [hashChain, hashProbe],
  graph: [bfs, dfs, topo, dijkstra, prim, kruskal], greedy: [activity, greedyCoins], dp: [coinDP, knapsack, lcs],
}
