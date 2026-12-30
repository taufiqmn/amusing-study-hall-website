'use client'

import { useLang } from '@/lib/lang'
import { sayBn } from './sayBn'

/** a step caption in the chosen language */
export default function Say({ children, bn }: { children: string; bn?: string }) { return <>{useLang() === 'bn' ? bn ?? sayBn(children) : children}</> }
