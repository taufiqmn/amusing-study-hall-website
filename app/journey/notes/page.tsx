import { Suspense } from 'react'
import GlassPage from '@/components/ui/GlassPage'
import ToNotes from '@/components/journey/ToNotes'

export default function NotesPage() {
  return <GlassPage><Suspense fallback={null}><ToNotes /></Suspense></GlassPage>
}
