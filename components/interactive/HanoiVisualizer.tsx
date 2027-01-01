'use client'

import Say from './ds/Say'
import Tx from '@/components/ui/Tx'
import { useMemo, useState } from 'react'
import StepLab from './ds/StepLab'
import CodePanel from './ds/CodePanel'
import lab from './ds/Lab.module.css'
import { Segment, SizePicker } from './ds/LabParts'
import { PEGS, freshTower, hanoiSteps, hanoiTurn, type HanoiFrame } from './ds/basics'
import css from './Basics.module.css'

// TOWER OF HANOI: watch recursion solve it, or move the disks yourself.
// In lessons:  { "b": "interactive", "name": "hanoi-visualizer", "props": {} }

const make = (el: HTMLElement, theme: 'light' | 'dark') => import('./ds/HanoiScene').then(({ HanoiScene }) => new HanoiScene(el, theme))
const HELLO = 'Your turn. Bring every disk to C. A big disk may never sit on a smaller one.'

export default function HanoiVisualizer({ disks = 3 }: { disks?: number }) {
  const [size, setSize] = useState(disks)
  const [mode, setMode] = useState<'watch' | 'play'>('watch')
  const [mine, setMine] = useState<HanoiFrame>(() => freshTower(disks, HELLO))
  const solution = useMemo(() => hanoiSteps(size), [size])
  const turn = useMemo(() => [mine], [mine])
  const playing = mode === 'play', best = 2 ** size - 1

  const reset = (n: number) => { setSize(n); setMine(freshTower(n, HELLO)) }
  const press = (peg: number) => { if (playing) setMine((f) => hanoiTurn(f, peg)) }

  return (
    <>
      <p className={`${css.idea} only-en`}>Move the whole tower to C, one disk at a time. The trick is to trust the function: to move 3 disks, first ask for 2, move the big one, then ask for 2 again.</p>
      <p className={`${css.bn} only-bn`} lang="bn">পুরো টাওয়ারটা C-তে নিতে হবে, একবারে একটা করে। কৌশলটা হলো: ৩টা সরাতে আগে উপরের ২টা সরাও, বড়টা নাও, তারপর আবার সেই ২টা। এভাবে নিজেকেই ডাকাকে বলে recursion।</p>
      <StepLab
        frames={playing ? turn : solution} start="wait" make={make} pace={playing ? 1 : size > 6 ? 3 : size > 4 ? 1.7 : 1} onPick={press}
        controls={<>
          <Segment label="Mode" value={mode} options={[{ id: 'watch', label: 'Watch it' }, { id: 'play', label: 'Play it myself' }]} onChange={(m) => { setMode(m); setMine(freshTower(size, HELLO)) }} />
          <SizePicker value={size} min={3} max={8} onChange={reset} />
        </>}
        dock={playing ? <>
          {PEGS.map((p, i) => <button key={p} type="button" className={mine.hand ? lab.primary : lab.glassBtn} onClick={() => press(i)} aria-label={mine.hand ? `Put the disk on ${p}` : `Take a disk from ${p}`}>{p}</button>)}
          <button type="button" className={lab.glassBtn} onClick={() => reset(size)}><Tx>Restart</Tx></button>
        </> : undefined}
        corner={(f) => <><b>{f.moves}</b> <Say bn={`চাল, মোট ${best}`}>{`of ${best} moves`}</Say></>}
        code={(f) => <CodePanel topic="hanoi" size={size} active={f.tags} note={f.note} />}
        below={(f) => (
          <div className={css.calls}>
            <h3><Tx>{playing ? 'How many moves does it need?' : 'Jobs waiting on the stack'}</Tx></h3>
            {playing ? <p>{size} {size === 1 ? 'disk needs' : 'disks need'} at least {best} {best === 1 ? 'move' : 'moves'}. Every extra disk doubles the work and adds one: 1, 3, 7, 15, 31, 63, 127, 255.</p>
              : f.stack.length ? <ol>{f.stack.map((c, i) => <li key={`${i}-${c.n}-${c.from}-${c.to}`}>hanoi({c.n}, {PEGS[c.from]}, {PEGS[c.helper]}, {PEGS[c.to]})</li>)}</ol>
              : <p>{f.moves ? 'Empty. Every job is finished.' : 'Each call waits here until the smaller job inside it is done.'}</p>}
          </div>
        )}
      />
    </>
  )
}
