'use client'

import { useMemo, useState } from 'react'
import { useLang } from '@/lib/lang'
import StepLab from './ds/StepLab'
import CodePanel from './ds/CodePanel'
import lab from './ds/Lab.module.css'
import { SizePicker } from './ds/LabParts'
import { queenSteps } from './ds/extra'
import css from './Basics.module.css'

// N QUEENS: the computer tries, gets stuck, goes back and tries again.
const make = (el: HTMLElement, theme: 'light' | 'dark') => import('./ds/QueenScene').then(({ QueenScene }) => new QueenScene(el, theme))

export default function QueensVisualizer() {
  const bn = useLang() === 'bn'
  const [n, setN] = useState(4)
  const frames = useMemo(() => queenSteps(n), [n])
  return (
    <>
      <p className={bn ? css.bn : css.idea} lang={bn ? 'bn' : undefined}>{bn ? 'এমনভাবে রানি বসাও যেন কেউ কাউকে মারতে না পারে। কম্পিউটার এক সারি এক সারি করে চেষ্টা করে। আটকে গেলে এক সারি ফিরে গিয়ে অন্য ঘর দেখে। একে বলে backtracking (ফিরে গিয়ে অন্য পথ)।' : 'Place the queens so that none can attack another. The computer fills one row at a time. When it gets stuck, it goes back one row and tries another square. This is called backtracking.'}</p>
      <StepLab frames={frames} make={make} pace={n > 4 ? 1.8 : 1.15}
        controls={<SizePicker value={n} min={4} max={6} onChange={setN} />}
        corner={(f) => <><b>{f.tries}</b> {bn ? 'ঘর দেখা' : 'squares tried'} <b>{f.backs}</b> {bn ? 'বার ফেরা' : 'times back'}</>}
        code={(f) => <CodePanel topic="queens" size={n} active={f.tags} note={f.note} />}
        below={(f) => <div className={lab.memory}><p className={lab.memTitle}>{bn ? 'queen[সারি] = কলাম' : 'queen[row] = column'}</p><div className={css.nodes}>{f.q.map((c, r) => <div key={r} className={css.nodeCell} data-on={f.look?.[0] === r || undefined}><b>{c ?? '·'}</b><span>queen[{r}]</span></div>)}</div></div>} />
    </>
  )
}
