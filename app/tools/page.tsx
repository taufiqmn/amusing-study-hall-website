import type { Metadata } from 'next'
import { Suspense } from 'react'
import GlassPage from '@/components/ui/GlassPage'
import ToolsClient from '@/components/tools/ToolsClient'

export const metadata: Metadata = {
  title: 'Coding tools: stack, queue, sorting, SQL and more | Amusing Study Hall',
  description: 'Interactive tools for programming students. Push and pop a 3D stack, run a queue, race searches and see the C, C++, Java and Python code run line by line.',
}

export default function ToolsPage() {
  return (
    <GlassPage>
      <Suspense fallback={null}>
        <ToolsClient />
      </Suspense>
    </GlassPage>
  )
}
