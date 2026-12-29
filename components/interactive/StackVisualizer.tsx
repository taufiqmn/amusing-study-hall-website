import StackPlayground from './StackPlayground'

// Older lessons ask for "stack-visualizer". It is the same playground, opened with three numbers inside.
export default function StackVisualizer() {
  return <StackPlayground defaultSize={6} initial={[10, 20, 30]} />
}
