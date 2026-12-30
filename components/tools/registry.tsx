import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

// Every tool on /tools. To add one: write the component, add an entry here and a
// drawing in ToolGlyph.tsx. Each tool loads only when somebody opens it.
//
// `slug` makes the link:  /tools?tool=stack
// `was` keeps older links working, such as the ones on the home page.

export type Group = 'Data structures' | 'Algorithms' | 'Database' | 'Linear algebra'
export type Tool = { slug: string; title: string; group: Group; line: string; was?: string[]; C: ComponentType }

const loading = () => <p style={{ padding: '60px 0', textAlign: 'center', color: 'var(--foreground-muted)' }}>Opening the tool…</p>
const load = (f: () => Promise<{ default: ComponentType }>) => dynamic(f, { ssr: false, loading })

// Order matters: coding tools first, then database, then maths.
export const GROUPS: Group[] = ['Data structures', 'Algorithms', 'Database', 'Linear algebra']

export const TOOLS: Tool[] = [
  { slug: 'stack', title: 'Stack', group: 'Data structures', line: 'Push, pop and peek inside a glass box. Watch the code run beside it in C, C++, Java or Python.', was: ['Stack Playground', 'Stack Machine'], C: load(() => import('@/components/interactive/StackPlayground')) },
  { slug: 'queue', title: 'Queue', group: 'Data structures', line: 'Send blocks through a glass tube, and find the place it wastes.', was: ['Queue Simulator', 'Queue Playground'], C: load(() => import('@/components/interactive/QueuePlayground')) },
  { slug: 'circular-queue', title: 'Circular queue', group: 'Data structures', line: 'A ring of glass. Follow rear through the gate, from the last index back to 0.', was: ['Circular Queue Ring', 'circular', 'ring-queue'], C: load(async () => { const { default: Q } = await import('@/components/interactive/QueuePlayground'); return { default: () => <Q defaultMode="ring" only /> } }) },
  { slug: 'array', title: 'Array', group: 'Data structures', line: 'A glass tray with 8 places. Insert or delete, and watch everyone shift.', was: ['Array Playground'], C: load(() => import('@/components/interactive/ArrayVisualizer')) },
  { slug: 'linked-list', title: 'Linked list', group: 'Data structures', line: 'Nodes joined by running light. Add, remove and turn every arrow around.', was: ['Linked List Lab', 'linkedlist'], C: load(() => import('@/components/interactive/LinkedListVisualizer')) },
  { slug: 'sorting', title: 'Sorting', group: 'Algorithms', line: 'Bubble, selection, insertion, quick and merge sort in 3D, with simple code in four languages.', was: ['Sorting Visualizer', 'bubble-sort', 'selection-sort', 'insertion-sort', 'quick-sort', 'merge-sort'], C: load(() => import('@/components/interactive/SortVisualizer')) },
  { slug: 'search', title: 'Search race', group: 'Algorithms', line: 'Linear against binary search on the same numbers. Guess who wins.', was: ['Search Race', 'binary-search', 'linear-search'], C: load(() => import('@/components/interactive/SearchVisualizer')) },
  { slug: 'hanoi', title: 'Tower of Hanoi', group: 'Algorithms', line: 'Watch one function call itself, or move the disks yourself.', was: ['Tower of Hanoi', 'tower-of-hanoi'], C: load(() => import('@/components/interactive/HanoiVisualizer')) },
  { slug: 'infix-postfix', title: 'Infix to postfix chart', group: 'Algorithms', line: 'Convert an expression one token at a time.', was: ['Infix ⇄ Postfix / Prefix'], C: load(() => import('@/components/interactive/InfixConvertLab')) },
  { slug: 'postfix-machine', title: 'Postfix machine', group: 'Algorithms', line: 'Step through the stack method used in exams.', was: ['Infix ⇄ Postfix Machine'], C: load(() => import('@/components/interactive/InfixPostfixLab')) },
  { slug: 'big-o', title: 'Big-O estimator', group: 'Algorithms', line: 'Paste code and see how its running time grows.', was: ['Complexity Lab'], C: load(() => import('@/components/interactive/ComplexityLab')) },
  { slug: 'sql', title: 'SQL playground', group: 'Database', line: 'Write Oracle-style SQL and run it here.', was: ['SQL Playground'], C: load(() => import('@/components/interactive/SqlPlayground')) },
  { slug: 'query-order', title: 'Query tracer', group: 'Database', line: 'See the real order SQL runs its clauses in.', was: ['Query Tracer'], C: load(() => import('@/components/interactive/QueryTracer')) },
  { slug: 'gaussian', title: 'Gaussian elimination', group: 'Linear algebra', line: 'Solve 2×2 to 4×4 systems row by row.', was: ['Gaussian Solver'], C: load(() => import('@/components/interactive/GaussianSolver')) },
  { slug: 'gauss-jordan', title: 'Gauss-Jordan', group: 'Linear algebra', line: 'Reduce all the way, then read off the answer.', was: ['Gauss-Jordan Solver'], C: load(async () => { const { default: G } = await import('@/components/interactive/GaussianSolver'); return { default: () => <G method="rref" /> } }) },
  { slug: 'cramer', title: "Cramer's rule", group: 'Linear algebra', line: 'Every determinant worked out in full.', was: ["Cramer's Rule Solver"], C: load(() => import('@/components/interactive/CramersRule')) },
]

export const findTool = (key: string | null) =>
  key ? TOOLS.find((t) => t.slug === key.toLowerCase() || t.was?.includes(key)) : undefined
