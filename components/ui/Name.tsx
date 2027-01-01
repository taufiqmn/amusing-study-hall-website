'use client'

import { useTitle } from '@/lib/titles'

/** the name of a course or lesson in the chosen language (lib/titles.ts) */
export default function Name({ children }: { children: string }) { return <>{useTitle()(children)}</> }
