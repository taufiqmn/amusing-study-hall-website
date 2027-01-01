import type { Metadata } from 'next'
import { Suspense } from 'react'
import GlassPage from '@/components/ui/GlassPage'
import JourneyClient from '@/components/journey/JourneyClient'

export const metadata: Metadata = {
  title: 'Learn Python or C step by step, like a game | Amusing Study Hall',
  description: 'A free Python and C journey in Bangla and English. Write real code in the page, get it checked at once, and build your first game.',
}

export default function JourneyPage() {
  return <GlassPage calm={0.15}><Suspense fallback={null}><JourneyClient /></Suspense></GlassPage>
}
