'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { musicOn, onMusic, resumeMusic, setMusic } from '@/lib/music'
import { LiquidLayer } from '@/components/ui/Liquid'
import styles from './MusicButton.module.css'

export default function MusicButton() {
  const on = useSyncExternalStore(onMusic, musicOn, () => false)
  useEffect(() => resumeMusic(), [])
  return (
    <button type="button" data-music className={styles.btn} aria-pressed={on} aria-label="Study music" title={on ? 'Music off' : 'Music on'} onClick={() => void setMusic(!on)}>
      <LiquidLayer kind="button" />
      <span className={styles.bars} aria-hidden="true"><i /><i /><i /><i /></span>
      <svg className={styles.note} viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v11.500M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z" /></svg>
    </button>
  )
}
