'use client'

import { useMemo, useState } from 'react'
import { useLang } from '@/lib/lang'
import { Lines, Queen, attacks } from '@/components/challenge/queens'
import board from '@/components/challenge/Challenge.module.css'
import StepLab from './ds/StepLab'
import CodePanel from './ds/CodePanel'
import lab from './ds/Lab.module.css'
import { Segment } from './ds/LabParts'
import { queenSteps, type QueenFrame } from './ds/extra'
import css from './Basics.module.css'

// N QUEENS: the computer tries, gets stuck, goes back and tries again.
// The board is flat and always square. Red lines show where every queen can move.

function Board({ f }: { f: QueenFrame }) {
  return (
    <div className={board.square} style={{ width: 'min(100cqw, 100cqh)' }}>
      <div className={board.grid} style={{ gridTemplateColumns: `repeat(${f.n}, 1fr)`, gridTemplateRows: `repeat(${f.n}, 1fr)` }}>
        {f.q.map((qc, r) => Array.from({ length: f.n }, (_, c) => { const here = qc === c, look = f.look?.[0] === r && f.look[1] === c
          return <span key={`${r},${c}`} className={css.tile} data-dark={(r + c) % 2 || undefined} data-red={(!here && attacks(f.q, r, c) >= 0) || undefined} data-look={look ? (f.kind === 'move' ? 'yes' : 'no') : undefined}>{here && <Queen />}</span> }))}
      </div>
      <Lines q={f.q} from={f.kind === 'move' ? f.look?.[0] : null} strong={f.hit !== null && f.look ? [[f.hit, ...f.look]] : undefined} />
    </div>)
}

export default function QueensVisualizer() {
  const bn = useLang() === 'bn'
  const [size, setSize] = useState<'4' | '8' | '16'>('4')
  const n = Number(size), frames = useMemo(() => queenSteps(n), [n])
  return (
    <StepLab frames={frames} view={(f) => <Board f={f} />} pace={n > 4 ? 1.7 : 1}
      controls={<Segment label={bn ? 'বোর্ড' : 'Board'} value={size} options={[{ id: '4', label: bn ? 'সহজ 4×4' : 'Easy 4×4' }, { id: '8', label: bn ? 'মাঝারি 8×8' : 'Medium 8×8' }, { id: '16', label: bn ? 'কঠিন 16×16' : 'Hard 16×16' }]} onChange={setSize} />}
      corner={(f) => <><b>{f.tries}</b> {bn ? 'ঘর দেখা' : 'squares tried'} <b>{f.backs}</b> {bn ? 'বার ফেরা' : 'times back'}</>}
      code={(f) => <CodePanel topic="queens" size={n} active={f.tags} note={f.note} />}
      below={(f) => <div className={lab.memory}><p className={lab.memTitle}>{bn ? 'queen[সারি] = কলাম' : 'queen[row] = column'}</p><div className={css.nodes}>{f.q.map((c, r) => <div key={r} className={css.nodeCell} data-on={f.look?.[0] === r || undefined}><b>{c ?? '·'}</b><span>queen[{r}]</span></div>)}</div></div>} />
  )
}
