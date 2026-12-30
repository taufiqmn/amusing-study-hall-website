'use client'

import { num, useLang } from '@/lib/lang'

/** both languages written on the spot, for sentences with numbers in them */
export function Tl({ en, bn }: { en: string; bn: string }) { return <>{useLang() === 'bn' ? num(bn, 'bn') : en}</> }
