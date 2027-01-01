'use client'

import { useState } from 'react'
import { SIMS } from './index'
import Challenge from './Challenge'

/** a "Try it yourself" inside a lesson */
export default function InLesson({ tool, only }: { tool: string; only?: string[] }) {
  const [sims] = useState(() => SIMS[tool].filter((x) => !only || only.includes(x.id)))
  return <Challenge sims={sims} />
}
