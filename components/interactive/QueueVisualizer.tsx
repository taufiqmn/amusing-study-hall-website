import QueuePlayground from './QueuePlayground'

// Older lessons ask for "queue-visualizer". Same playground, straight mode.
export default function QueueVisualizer() {
  return <QueuePlayground defaultSize={6} defaultMode="line" />
}
