'use client'

import { useT } from '@/lib/lang'

/** <Tx>Log in</Tx> shows the sentence in the chosen language (see lib/bn.ts) */
export default function Tx({ children }: { children: string }) { return <>{useT()(children)}</> }
