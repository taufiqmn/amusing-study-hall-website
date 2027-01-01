import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

// Every tool on /tools. To add one: write the component, add an entry here and a
// drawing in ToolGlyph.tsx. Each tool loads only when somebody opens it.
//
// `slug` makes the link:  /tools?tool=stack
// `was` keeps older links working, such as the ones on the home page.

export type Group = 'Data structures' | 'Algorithms' | 'Database' | 'Linear algebra'
export type Tool = { slug: string; title: string; group: Group; line: string; bn: string; was?: string[]; C: ComponentType }

const loading = () => <p style={{ padding: '60px 0', textAlign: 'center', color: 'var(--foreground-muted)' }}>Opening the tool…</p>
const load = (f: () => Promise<{ default: ComponentType }>) => dynamic(f, { ssr: false, loading })
const watch = (tool: string) => load(async () => { const { default: W } = await import('@/components/challenge/Watch'); return { default: () => <W tool={tool} /> } })

// Order matters: coding tools first, then database, then maths.
export const GROUPS: Group[] = ['Data structures', 'Algorithms', 'Database', 'Linear algebra']

export const TOOLS: Tool[] = [
  { slug: 'stack', title: 'Stack', group: 'Data structures', line: 'Push, pop and peek inside a glass box. Watch the code run beside it in C, C++, Java or Python.', bn: 'কাচের বাক্সে push, pop আর peek। পাশে C, C++, Java বা Python কোড চলতে দেখো।', was: ['Stack Playground', 'Stack Machine'], C: load(() => import('@/components/interactive/StackPlayground')) },
  { slug: 'queue', title: 'Queue', group: 'Data structures', line: 'Send blocks through a glass tube, and find the place it wastes.', bn: 'কাচের নলে ব্লক পাঠাও, আর দেখো কোন ঘরটা নষ্ট হয়।', was: ['Queue Simulator', 'Queue Playground'], C: load(() => import('@/components/interactive/QueuePlayground')) },
  { slug: 'circular-queue', title: 'Circular queue', group: 'Data structures', line: 'A ring of glass. Follow rear through the gate, from the last index back to 0.', bn: 'কাচের আংটি। শেষ index থেকে আবার 0-তে rear কীভাবে যায় দেখো।', was: ['Circular Queue Ring', 'circular', 'ring-queue'], C: load(async () => { const { default: Q } = await import('@/components/interactive/QueuePlayground'); return { default: () => <Q defaultMode="ring" only /> } }) },
  { slug: 'array', title: 'Array', group: 'Data structures', line: 'A glass tray of places side by side. Insert or delete, and watch everyone shift.', bn: 'পাশাপাশি ঘরের কাচের ট্রে। বসাও বা মুছো, আর দেখো সবাই কীভাবে সরে।', was: ['Array Playground'], C: load(() => import('@/components/interactive/ArrayVisualizer')) },
  { slug: 'linked-list', title: 'Linked list', group: 'Data structures', line: 'Nodes joined by running light. Add, remove and turn every arrow around.', bn: 'আলোর দাগে জোড়া node। যোগ করো, বাদ দাও, তীরগুলো উল্টে দাও।', was: ['Linked List Lab', 'linkedlist'], C: load(() => import('@/components/interactive/LinkedListVisualizer')) },
  { slug: 'doubly-linked-list', title: 'Doubly linked list', group: 'Data structures', line: 'Every node knows both neighbours. Join new ones and take old ones out.', bn: 'প্রতিটা node দুই পাশের প্রতিবেশীকে চেনে। নতুন জোড়া দাও, পুরোনো বাদ দাও।', was: ['doubly', 'dll'], C: watch('doubly-linked-list') },
  { slug: 'bst', title: 'Binary search tree', group: 'Data structures', line: 'Smaller goes left, bigger goes right. Insert, delete and walk through the tree.', bn: 'ছোট যায় বামে, বড় যায় ডানে। বসাও, মুছো, আর গাছের ভেতর হাঁটো।', was: ['tree', 'binary-tree', 'binary-search-tree'], C: watch('bst') },
  { slug: 'heap', title: 'Heap', group: 'Data structures', line: 'The biggest number always climbs to the top.', bn: 'সবচেয়ে বড় সংখ্যা সবসময় উপরে উঠে আসে।', was: ['priority-queue', 'heap-sort'], C: watch('heap') },
  { slug: 'hash-table', title: 'Hash table', group: 'Data structures', line: 'One small sum tells you the box. No searching.', bn: 'একটা ছোট হিসাবেই বাক্সের নম্বর জানা যায়। খুঁজতে হয় না।', was: ['hash', 'hashing'], C: watch('hash-table') },
  { slug: 'sorting', title: 'Sorting', group: 'Algorithms', line: 'Bubble, selection, insertion, quick and merge sort in 3D, with simple code in four languages.', bn: 'Bubble, selection, insertion, quick আর merge sort 3D-তে, চার ভাষায় সহজ কোডসহ।', was: ['Sorting Visualizer', 'bubble-sort', 'selection-sort', 'insertion-sort', 'quick-sort', 'merge-sort'], C: load(() => import('@/components/interactive/SortVisualizer')) },
  { slug: 'search', title: 'Search race', group: 'Algorithms', line: 'Linear against binary search on the same numbers. Guess who wins.', bn: 'একই সংখ্যায় linear আর binary search। কে জিতবে বলো তো?', was: ['Search Race', 'binary-search', 'linear-search'], C: load(() => import('@/components/interactive/SearchVisualizer')) },
  { slug: 'hanoi', title: 'Tower of Hanoi', group: 'Algorithms', line: 'Watch one function call itself, or move the disks yourself.', bn: 'একটা function নিজেকে কীভাবে ডাকে দেখো, বা নিজেই চাকতি সরাও।', was: ['Tower of Hanoi', 'tower-of-hanoi'], C: load(() => import('@/components/interactive/HanoiVisualizer')) },
  { slug: 'n-queens', title: 'N-Queens', group: 'Algorithms', line: 'Watch the computer try, get stuck and go back. Then place the queens yourself.', bn: 'কম্পিউটার চেষ্টা করে, আটকায়, ফিরে যায়। তারপর নিজে রানি বসাও।', was: ['queens', 'nqueens', 'n-queen'], C: load(() => import('@/components/interactive/QueensVisualizer')) },
  { slug: 'huffman', title: 'Huffman tree', group: 'Algorithms', line: 'Build a tree that gives short codes to the letters you use most.', bn: 'এমন tree বানাও, যেখানে বেশি আসা অক্ষর ছোট কোড পায়।', was: ['huffman-tree', 'huffman-coding'], C: load(() => import('@/components/interactive/HuffmanVisualizer')) },
  { slug: 'graph', title: 'Graph', group: 'Algorithms', line: 'BFS, DFS, job order, the shortest way and the cheapest net, on roads you can press.', bn: 'BFS, DFS, কাজের ক্রম, সবচেয়ে ছোট পথ আর সবচেয়ে সস্তা জাল, সব হাতে-কলমে।', was: ['bfs', 'dfs', 'dijkstra', 'prim', 'kruskal', 'topo'], C: watch('graph') },
  { slug: 'greedy', title: 'Greedy choice', group: 'Algorithms', line: 'Take the best thing now. See when it wins and when it fails.', bn: 'এখন যেটা সেরা সেটাই নাও। দেখো কখন জেতে আর কখন ঠকে।', was: ['activity'], C: watch('greedy') },
  { slug: 'dp', title: 'Dynamic programming', group: 'Algorithms', line: 'Fill a table box by box: coins, a bag, and two words.', bn: 'এক ঘর এক ঘর করে টেবিল ভরো: মুদ্রা, ব্যাগ, আর দুটো শব্দ।', was: ['knapsack', 'lcs', 'dynamic-programming'], C: watch('dp') },
  { slug: 'infix-postfix', title: 'Infix to postfix chart', group: 'Algorithms', line: 'Convert an expression one token at a time.', bn: 'একটা একটা টুকরো ধরে রাশি বদলাও।', was: ['Infix ⇄ Postfix / Prefix'], C: load(() => import('@/components/interactive/InfixConvertLab')) },
  { slug: 'postfix-machine', title: 'Postfix machine', group: 'Algorithms', line: 'Step through the stack method used in exams.', bn: 'পরীক্ষার stack পদ্ধতিটা ধাপে ধাপে দেখো।', was: ['Infix ⇄ Postfix Machine'], C: load(() => import('@/components/interactive/InfixPostfixLab')) },
  { slug: 'big-o', title: 'Big-O estimator', group: 'Algorithms', line: 'Paste code and see how its running time grows.', bn: 'কোড দাও, দেখো সময় কীভাবে বাড়ে।', was: ['Complexity Lab'], C: load(() => import('@/components/interactive/ComplexityLab')) },
  { slug: 'sql', title: 'SQL playground', group: 'Database', line: 'Write Oracle-style SQL and run it here.', bn: 'Oracle ধাঁচের SQL লিখে এখানেই চালাও।', was: ['SQL Playground'], C: load(() => import('@/components/interactive/SqlPlayground')) },
  { slug: 'query-order', title: 'Query tracer', group: 'Database', line: 'See the real order SQL runs its clauses in.', bn: 'SQL আসলে কোন ক্রমে কাজ করে দেখো।', was: ['Query Tracer'], C: load(() => import('@/components/interactive/QueryTracer')) },
  { slug: 'gaussian', title: 'Gaussian elimination', group: 'Linear algebra', line: 'Solve 2×2 to 4×4 systems row by row.', bn: '2×2 থেকে 4×4 সমীকরণ সারি ধরে সমাধান করো।', was: ['Gaussian Solver'], C: load(() => import('@/components/interactive/GaussianSolver')) },
  { slug: 'gauss-jordan', title: 'Gauss-Jordan', group: 'Linear algebra', line: 'Reduce all the way, then read off the answer.', bn: 'শেষ পর্যন্ত কমাও, তারপর উত্তর পড়ে নাও।', was: ['Gauss-Jordan Solver'], C: load(async () => { const { default: G } = await import('@/components/interactive/GaussianSolver'); return { default: () => <G method="rref" /> } }) },
  { slug: 'cramer', title: "Cramer's rule", group: 'Linear algebra', line: 'Every determinant worked out in full.', bn: 'প্রতিটা নির্ণায়ক পুরো হিসাব করে দেখানো।', was: ["Cramer's Rule Solver"], C: load(() => import('@/components/interactive/CramersRule')) },
]

/** tools with a "Try it yourself", and the names of their games (see components/challenge) */
export const TRY: Record<string, string[] | undefined> = {
  stack: ['stack', 'brackets', 'reverse-word'], queue: ['queue', 'pass-ball'], 'circular-queue': ['circular-queue'], array: ['array', 'array-index', 'array-search', 'array-max', 'array-reverse'], 'linked-list': ['list-build', 'linked-list', 'list-search', 'list-reverse', 'list-free'], sorting: ['bubble', 'selection', 'insertion', 'quick', 'merge'],
  search: ['search'], hanoi: ['hanoi'], 'n-queens': ['n-queens'], huffman: ['huffman'], 'infix-postfix': ['infix-postfix'],
  'doubly-linked-list': ['doubly'], bst: ['bst-insert', 'bst-delete', 'tree-walk'], heap: ['heap-insert', 'heap-remove'], 'hash-table': ['hash-chain', 'hash-probe'],
  graph: ['bfs', 'dfs', 'topo', 'dijkstra', 'prim', 'kruskal'], greedy: ['activity', 'greedy-coins'], dp: ['coin-dp', 'knapsack', 'lcs'],
}

export const findTool = (key: string | null) =>
  key ? TOOLS.find((t) => t.slug === key.toLowerCase() || t.was?.includes(key)) : undefined
