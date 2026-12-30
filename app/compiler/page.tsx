import type { Metadata } from 'next'
import { Suspense } from 'react'
import GlassPage from '@/components/ui/GlassPage'
import CompilerClient from '@/components/CompilerClient'

export const metadata: Metadata = {
  title: 'Online compiler for C, C++, Java and Python | Amusing Study Hall',
  description: 'Write and run C, C++, Java and Python in the browser. Free, with ready stack and queue examples.',
}

export default function CompilerPage() {
  return <GlassPage calm={0.25}><Suspense fallback={null}><CompilerClient /></Suspense></GlassPage>
}
