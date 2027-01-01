'use client'

import { useMemo, useState } from 'react'
import { useLang } from '@/lib/lang'
import StepLab from './ds/StepLab'
import CodePanel from './ds/CodePanel'
import lab from './ds/Lab.module.css'
import { Segment } from './ds/LabParts'
import { WORDS, huffmanSteps } from './ds/extra'
import css from './Basics.module.css'

// HUFFMAN TREE: frequent letters get short codes.
const make = (el: HTMLElement, theme: 'light' | 'dark') => import('./ds/HuffScene').then(({ HuffScene }) => new HuffScene(el, theme))

export default function HuffmanVisualizer() {
  const bn = useLang() === 'bn'
  const [w, setW] = useState<string>('ABRACADABRA')
  const [typed, setTyped] = useState(''), [wrong, setWrong] = useState(false)
  const own = () => { const x = typed.toUpperCase().replace(/[^A-Z]/g, ''), kinds = new Set(x).size; if (x.length < 3 || x.length > 14 || kinds < 2 || kinds > 9) setWrong(true); else setW(x) }
  const frames = useMemo(() => huffmanSteps(w), [w])
  return (
    <>
      <p className={bn ? css.bn : css.idea} lang={bn ? 'bn' : undefined}>{bn ? 'যে অক্ষর বেশি আসে, সে পায় ছোট কোড। যে কম আসে, সে পায় লম্বা কোড। তাই পুরো লেখাটা কম জায়গা নেয়। ZIP আর JPEG ফাইলেও এই বুদ্ধি কাজে লাগে।' : 'Letters that appear often get short codes, rare letters get long ones, so the whole text takes less space. ZIP and JPEG files use this idea too.'}</p>
      <StepLab frames={frames} make={make}
        controls={<><Segment label={bn ? 'শব্দ' : 'Word'} value={w} options={WORDS.map((id) => ({ id, label: id[0] + id.slice(1).toLowerCase() }))} onChange={setW} />
          <form className={css.ops} onSubmit={(e) => { e.preventDefault(); own() }}><label>{bn ? 'নিজের শব্দ' : 'Your own word'}<input style={{ width: 150 }} value={typed} maxLength={14} aria-invalid={wrong} onChange={(e) => { setTyped(e.target.value); setWrong(false) }} /></label><button type="submit" className={css.main}>{bn ? 'বানাও' : 'Build it'}</button></form>
          {wrong && <span role="alert" style={{ color: 'var(--bad)', fontWeight: 600 }}>{bn ? '৩ থেকে ১৪টা ইংরেজি অক্ষর লেখো, অন্তত ২ রকম, বেশি হলে ৯ রকম।' : 'Type 3 to 14 English letters, with 2 to 9 different ones.'}</span>}</>}
        corner={(f) => { const left = f.nodes.length - 2 * f.nodes.filter((x) => x.zero !== null).length; return <><b>{left}</b> {bn ? 'টা tree বাকি' : left === 1 ? 'tree left' : 'trees left'}</> }}
        code={(f) => <CodePanel topic="huffman" size={0} word={w} active={f.tags} note={f.note} />}
        below={(f) => <div className={lab.memory}><p className={lab.memTitle}>{bn ? 'অক্ষরগুলোর কোড' : 'The codes of the letters'}</p><div className={css.nodes}>{f.nodes.filter((x) => x.ch).map((x) => { const c = f.codes.find((k) => k[0] === x.ch)?.[1]; return <div key={x.id} className={css.nodeCell} data-on={f.pick.includes(x.id) || undefined}><b>{x.ch}</b><span>{c ?? (bn ? `${x.w} বার` : `${x.w} times`)}</span></div> })}</div></div>} />
    </>
  )
}
