import type { Metadata } from 'next'
import GlassPage from '@/components/ui/GlassPage'
import PracticeClient from '@/components/practice/PracticeClient'

export const metadata: Metadata = {
  title: 'Python practice game with a leaderboard | Amusing Study Hall',
  description: 'Endless Python questions at four levels, in Bangla and English. Beat your own record and climb the leaderboard.',
}

export default function PracticePage() {
  return <GlassPage calm={0.15}><PracticeClient /></GlassPage>
}
