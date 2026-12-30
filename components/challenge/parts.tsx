'use client'

import type { CSSProperties } from 'react'
import { useT } from '@/lib/lang'
import type { It } from './engine'
import css from './Challenge.module.css'

const HUES = [['#a98bff', '#6d3be0'], ['#7aa0ff', '#3f5fe0'], ['#6fe0f5', '#0e93b4'], ['#6fe3b4', '#12936a'], ['#ffd37a', '#df8a0c'], ['#ff9ac2', '#d63d78']]
export const hue = (v: number) => HUES[Math.min(5, Math.floor((Math.abs(v) / 100) * 6))]

/** a glass block with a number */
export function Cube({ item, from, h, small, dim, done, gold, label, tag }: { item: It; from?: string; h?: number; small?: boolean; dim?: boolean; done?: boolean; gold?: boolean; label?: string; tag?: string }) {
  const [a, z] = gold ? ['#ffe08a', '#ef9d12'] : hue(item.v)
  const style = { '--a': a, '--z': z, height: h } as CSSProperties
  const cls = `${css.cube} ${small ? css.small : ''} ${dim ? css.dim : ''} ${done ? css.done : ''} ${gold ? css.gold : ''}`
  return from !== undefined
    ? <button type="button" className={cls} style={style} data-from={from} data-key={item.id}>{label ?? item.v}{tag && <i>{tag}</i>}</button>
    : <span className={cls} style={style} data-key={item.id}>{label ?? item.v}{tag && <i>{tag}</i>}</span>
}
export function T({ en, bn }: { en: string; bn: string }) { const t = useT(); return <em className={css.label}>{t({ en, bn })}</em> }
