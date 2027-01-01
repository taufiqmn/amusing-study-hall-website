'use client'

import { useSearchParams } from 'next/navigation'
import { SIMS } from '@/components/challenge'
import Challenge from '@/components/challenge/Challenge'

/** loaded only when somebody presses "Try it yourself" */
export default function TryIt({ slug }: { slug: string }) {
  const asked = (useSearchParams().get('tool') ?? '').replace(/-sort$/, '')
  return <Challenge key={slug} sims={SIMS[slug]} start={asked === slug ? undefined : asked} />
}
