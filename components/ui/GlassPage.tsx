'use client'

import { useContext, useEffect, type ReactNode } from 'react'
import { Calm } from './SiteShell'

// Wrap a page in this to choose how quiet the background is.
// calm: 0 = full colour for pages you look at, 0.6 = quiet for pages you read.
// The menu and the background themselves live in SiteShell.

export default function GlassPage({ children, calm = 0.15 }: { children: ReactNode; calm?: number }) {
  const set = useContext(Calm)
  useEffect(() => { set(calm) }, [calm, set])
  return <>{children}</>
}
