'use client'

import { useSearchParams } from 'next/navigation'
import JourneyMap from './JourneyMap'
import JourneyPlayer from './JourneyPlayer'
import { journeyOf } from './tracks'

/** /journey is the Python road map, /journey?lang=c the C one, and &stop=print plays that stop */
export default function JourneyClient() {
  const q = useSearchParams(), j = journeyOf(q.get('lang')), stop = q.get('stop')
  const i = j.stops.findIndex((s) => s.id === stop)
  return i === -1 ? <JourneyMap key={j.id} journey={j} /> : <JourneyPlayer key={j.id + j.stops[i].id} journey={j} stop={j.stops[i]} stopNo={i + 1} next={j.stops[i + 1]} />
}
