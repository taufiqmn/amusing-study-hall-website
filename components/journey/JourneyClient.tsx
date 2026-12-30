'use client'

import { useSearchParams } from 'next/navigation'
import JourneyMap from './JourneyMap'
import JourneyPlayer from './JourneyPlayer'
import { PYTHON } from './python'

/** /journey is the road map, /journey?stop=print plays that stop */
export default function JourneyClient() {
  const stop = useSearchParams().get('stop')
  const i = PYTHON.findIndex((s) => s.id === stop)
  return i === -1 ? <JourneyMap /> : <JourneyPlayer key={PYTHON[i].id} stop={PYTHON[i]} stopNo={i + 1} next={PYTHON[i + 1]} />
}
