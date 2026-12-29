import QueuePlayground from './QueuePlayground'

// Older lessons ask for "circular-queue-ring". Same playground, ring mode.
export default function CircularQueueRing({ defaultSize = 6 }: { defaultSize?: number }) {
  return <QueuePlayground defaultSize={defaultSize} defaultMode="ring" />
}
