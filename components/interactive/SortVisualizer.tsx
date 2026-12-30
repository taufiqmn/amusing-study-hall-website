import { Suspense } from 'react'
import SortPlayground from './SortPlayground'
import type { Algo } from './ds/sorts'

// Lessons ask for "sort-visualizer". Same tool as /tools?tool=sorting.
export default function SortVisualizer(props: { algo?: Algo; nums?: number[] }) {
  return <Suspense fallback={null}><SortPlayground {...props} /></Suspense>
}
