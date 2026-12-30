'use client'

import { useState, type FormEvent } from 'react'
import s from './learn.module.css'

type L = { lang?: string }

/* ---------- slicing ---------- */
export function StringSlicer({ word = 'PROGRAM', java = false }: { word?: string; java?: boolean }) {
  const [a, setA] = useState(1)
  const [b, setB] = useState(4)
  const n = word.length, cut = word.slice(a, Math.max(a, b))
  return (
    <div className={s.card}>
      <div className={s.letters} style={{ ['--n' as string]: n }}>
        {[...word].map((ch, i) => <div key={i} className={`${s.letter} ${i >= a && i < b ? s.letterOn : ''}`}><em>{i}</em><b>{ch}</b>{!java && <em>{i - n}</em>}</div>)}
      </div>
      <div className={s.sliders}>
        <label className={s.slide}>start <b>{a}</b><input type="range" min={0} max={n} value={a} onChange={(e) => setA(+e.target.value)} style={{ ['--p' as string]: `${(a / n) * 100}%` }} /></label>
        <label className={s.slide}>stop <b>{b}</b><input type="range" min={0} max={n} value={b} onChange={(e) => setB(+e.target.value)} style={{ ['--p' as string]: `${(b / n) * 100}%` }} /></label>
      </div>
      <p className={s.formula}>{java ? `word.substring(${a}, ${b})` : `word[${a}:${b}]`} <b key={cut} className={s.value}>{java && a > b ? 'error: start is after stop' : `"${cut}"`}</b></p>
    </div>
  )
}

/* ---------- C string with its hidden end mark ---------- */
export function CString({ word = 'CAT' }: { word?: string }) {
  const [text, setText] = useState(word)
  const [size, setSize] = useState(6)
  const fits = text.length < size
  return (
    <div className={s.card}>
      <div className={s.row}>
        <label className={s.field}>Text <input value={text} maxLength={8} onChange={(e) => setText(e.target.value.replace(/[^\x20-\x7e]/g, ''))} /></label>
        <span className={s.field}>char s[{size}] <button type="button" className={s.btn} aria-label="Smaller array" disabled={size <= 2} onClick={() => setSize(size - 1)}>−</button><button type="button" className={s.btn} aria-label="Bigger array" disabled={size >= 9} onClick={() => setSize(size + 1)}>+</button></span>
      </div>
      <div className={s.letters} style={{ ['--n' as string]: Math.max(size, text.length + 1) }}>
        {Array.from({ length: Math.max(size, text.length + 1) }, (_, i) => (
          <div key={i} className={`${s.letter} ${i < text.length ? s.letterOn : ''} ${i === text.length ? s.letterEnd : ''} ${i >= size ? s.letterOut : ''}`}><em>{i}</em><b>{i < text.length ? text[i] : i === text.length ? '\\0' : ''}</b></div>
        ))}
      </div>
      <p className={s.say} role="status">{fits ? `${text.length} letters + 1 end mark = ${text.length + 1} boxes. It fits.` : `Too small! It needs ${text.length + 1} boxes. The red ones write over somebody else's memory.`}</p>
    </div>
  )
}

/* ---------- dictionary ---------- */
export function DictDrawers() {
  const [data, setData] = useState<[string, string][]>([['Rafi', '0171'], ['Tania', '0182'], ['Mim', '0193']])
  const [open, setOpen] = useState('')
  const [k, setK] = useState('Joy')
  const [v, setV] = useState('0155')
  const put = (e: FormEvent) => {
    e.preventDefault()
    if (!k.trim()) return
    setData((d) => (d.some(([x]) => x === k) ? d.map((x) => (x[0] === k ? [k, v] : x)) : [...d.slice(-5), [k, v]]))
    setOpen(k)
  }
  return (
    <div className={s.card}>
      <div className={s.drawers}>
        {data.map(([key, val]) => (
          <button key={key} type="button" aria-expanded={open === key} className={`${s.drawer} ${open === key ? s.drawerOpen : ''}`} onClick={() => setOpen(open === key ? '' : key)}><b>{key}</b><span key={val}>{val}</span></button>
        ))}
      </div>
      <form className={s.row} onSubmit={put}>
        <label className={s.field}>Key <input value={k} maxLength={10} onChange={(e) => setK(e.target.value)} /></label>
        <label className={s.field}>Value <input value={v} maxLength={8} onChange={(e) => setV(e.target.value)} /></label>
        <button className={s.main}>Store</button>
      </form>
      <p className={s.say} role="status">{open ? `The key "${open}" opens one drawer at once. No searching from the start.` : 'Click a name to open its drawer. Then store "Rafi" again with a new number.'}</p>
    </div>
  )
}

/* ---------- and, or, not ---------- */
export function LogicLights({ lang = 'python' }: L) {
  const [a, setA] = useState(true)
  const [b, setB] = useState(false)
  const [and, or, not] = lang === 'python' ? ['and', 'or', 'not '] : ['&&', '||', '!']
  const lamp = (on: boolean, text: string) => <div key={text} className={`${s.lamp} ${on ? s.lampOn : ''}`}><i /><code>{text}</code><span>{on ? 'true' : 'false'}</span></div>
  return (
    <div className={s.card}>
      <div className={s.row}>
        {([['a', a, setA], ['b', b, setB]] as const).map(([n, on, set]) => <button key={n} type="button" role="switch" aria-checked={on} className={`${s.switch} ${on ? s.switchOn : ''}`} onClick={() => set(!on)}><i /><span>{n} is {on ? 'true' : 'false'}</span></button>)}
      </div>
      <div className={s.lamps}>{lamp(a && b, `a ${and} b`)}{lamp(a || b, `a ${or} b`)}{lamp(!a, `${not}a`)}</div>
    </div>
  )
}

/* ---------- pointers ---------- */
export function PointerLab() {
  const [x, setX] = useState(10)
  const [y, setY] = useState(25)
  const [to, setTo] = useState<'x' | 'y'>('x')
  const [last, setLast] = useState('p holds an address, not a number of its own.')
  const house = (n: 'x' | 'y', v: number, ad: string) => <div className={`${s.house} ${to === n ? s.houseOn : ''}`}><em>address {ad}</em><b key={v} className={s.value}>{v}</b><span>int {n}</span></div>
  return (
    <div className={s.card}>
      <div className={s.street}>
        <div className={`${s.house} ${s.houseP}`}><em>address 2040</em><b key={to} className={s.value}>{to === 'x' ? '1000' : '1004'}</b><span>int *p</span></div>
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path key={to} className={s.arrow} d={to === 'x' ? 'M0 30C45 30 50 14 96 14' : 'M0 30C45 30 50 46 96 46'} /></svg>
        <div className={s.houses}>{house('x', x, '1000')}{house('y', y, '1004')}</div>
      </div>
      <div className={s.row}>
        <button type="button" className={`${s.btn} ${to === 'x' ? s.btnOn : ''}`} onClick={() => { setTo('x'); setLast('p = &x: now p holds 1000, the address of x.') }}>p = &amp;x</button>
        <button type="button" className={`${s.btn} ${to === 'y' ? s.btnOn : ''}`} onClick={() => { setTo('y'); setLast('p = &y: now p holds 1004, the address of y.') }}>p = &amp;y</button>
        <button type="button" className={s.main} onClick={() => { const f = (v: number) => v + 5; if (to === 'x') setX(f); else setY(f); setLast(`*p = *p + 5: went to house ${to === 'x' ? 1000 : 1004} and changed ${to}. p itself did not change.`) }}>*p = *p + 5</button>
      </div>
      <p className={s.say} role="status">{last}</p>
      <p className={s.tiny}>Real addresses are long and different on every run. 1000 and 1004 are used to keep it simple. An int takes 4 places.</p>
    </div>
  )
}

/* ---------- r, w, a ---------- */
export function FileModes() {
  const START = ['milk', 'sugar']
  const [file, setFile] = useState<string[]>(START)
  const [mode, setMode] = useState<'r' | 'w' | 'a' | ''>('')
  const [msg, setMsg] = useState('The file already has two lines. Open it in each mode.')
  const open = (m: 'r' | 'w' | 'a') => {
    setMode(m)
    if (m === 'r') setMsg(`Reading gives you ${file.length} lines. The file does not change.`)
    if (m === 'w') { setFile(['tea']); setMsg('"w" emptied the file first. Only the new line is left.') }
    if (m === 'a') { setFile((f) => [...f.slice(-4), 'tea']); setMsg('"a" kept everything and added one line at the end.') }
  }
  return (
    <div className={`${s.card} ${s.two}`}>
      <div className={`${s.paper} ${mode === 'r' ? s.paperRead : ''}`} key={mode === 'w' ? 'w' : 'p'}><span>shopping.txt</span>{file.map((l, i) => <p key={`${i}${l}`}>{l}</p>)}</div>
      <div>
        <div className={s.row}>{(['r', 'w', 'a'] as const).map((m) => <button key={m} type="button" className={`${s.btn} ${mode === m ? s.btnOn : ''}`} onClick={() => open(m)}>{`"${m}"`}</button>)}<button type="button" className={s.link} onClick={() => { setFile(START); setMode(''); setMsg('Back to two lines.') }}>Start over</button></div>
        <p className={s.say} role="status">{msg}</p>
      </div>
    </div>
  )
}

/* ---------- one class, many objects ---------- */
const HUES = ['#7c4dff', '#0fa3c4', '#e0851a', '#d93b7c', '#159a70']
export function ClassMaker({ lang = 'python' }: L) {
  const [list, setList] = useState([{ id: 1, name: 'Nova', bat: 100 }])
  const [name, setName] = useState('Pixo')
  const c = lang === 'c'
  const make = (e: FormEvent) => { e.preventDefault(); if (name.trim() && list.length < 5) { setList([...list, { id: Date.now(), name: name.trim(), bat: 100 }]); setName(['Zen', 'Luma', 'Orbi', 'Kite'][list.length - 1] ?? 'Echo') } }
  const code = c ? `struct Phone p = {"${name}", 100};` : lang === 'java' ? `new Phone("${name}", 100);` : `Phone("${name}", 100)`
  return (
    <div className={s.card}>
      <div className={s.factory}>
        <div className={s.blueprint}><b>{c ? 'struct' : 'class'} Phone</b><span>brand</span><span>battery</span>{!c && <span>play()</span>}</div>
        <div className={s.made}>
          {list.map((p, i) => (
            <button key={p.id} type="button" className={s.object} style={{ ['--h' as string]: HUES[i % 5] }} onClick={() => setList(list.map((q) => (q.id === p.id ? { ...q, bat: Math.max(0, q.bat - 20) } : q)))}>
              <b>{p.name}</b><i style={{ ['--b' as string]: `${p.bat}%` }} /><span>{p.bat}%</span>
            </button>
          ))}
        </div>
      </div>
      <form className={s.row} onSubmit={make}>
        <label className={s.field}>Brand <input value={name} maxLength={8} onChange={(e) => setName(e.target.value)} /></label>
        <button className={s.main} disabled={list.length >= 5}>Make one</button>
        <code className={s.formula} style={{ margin: 0 }}>{code}</code>
      </form>
      <p className={s.say}>Click one phone to use its battery. The others don&apos;t change. {list.length >= 5 && 'Five is enough for this table.'}</p>
    </div>
  )
}

/* ---------- inheritance ---------- */
export function FamilyTree({ lang = 'python' }: L) {
  const [kid, setKid] = useState<'Cat' | 'Fish'>('Cat')
  const own = kid === 'Cat'
  const [ask, setAsk] = useState<'' | 'name' | 'speak'>('')
  const inChild = ask === 'speak' && own
  return (
    <div className={s.card}>
      <div className={s.tree}>
        <div className={`${s.class} ${ask && !inChild ? s.classOn : ''}`}><b>Animal</b><span>name</span><span>speak() gives &quot;...&quot;</span></div>
        <svg viewBox="0 0 40 60" aria-hidden="true"><path key={ask + kid} className={`${s.arrow} ${ask && !inChild ? '' : s.arrowDim}`} d="M20 56V8M12 17l8-9 8 9" /></svg>
        <div className={`${s.class} ${inChild ? s.classOn : ''}`}><b>{lang === 'java' ? `${kid} extends Animal` : `${kid}(Animal)`}</b><span>{own ? 'speak() gives "Meow"' : 'nothing of its own'}</span></div>
      </div>
      <div className={s.row}>
        {(['Cat', 'Fish'] as const).map((k) => <button key={k} type="button" className={`${s.btn} ${kid === k ? s.btnOn : ''}`} onClick={() => { setKid(k); setAsk('') }}>{k}</button>)}
        <button type="button" className={s.main} onClick={() => setAsk('speak')}>{kid.toLowerCase()}.speak()</button>
        <button type="button" className={s.btn} onClick={() => setAsk('name')}>{kid.toLowerCase()}.name</button>
      </div>
      <p className={s.say} role="status">{!ask ? 'Ask the child something. Where is the answer found?' : inChild ? 'Cat has its own speak(), so the search stops here: "Meow".' : ask === 'speak' ? 'Fish has no speak(). Go up to Animal: "...".' : `${kid} does not define name. Go up to Animal and find it there.`}</p>
    </div>
  )
}

/* ---------- guess the number ---------- */
export function GuessGame() {
  const [secret, setSecret] = useState(42) // replaced by a random number on "New game"
  const [g, setG] = useState('')
  const [log, setLog] = useState<number[]>([])
  const last = log[log.length - 1], won = last === secret
  const lo = Math.max(0, ...log.filter((n) => n < secret)), hi = Math.min(101, ...log.filter((n) => n > secret))
  const guess = (e: FormEvent) => { e.preventDefault(); const n = parseInt(g, 10); if (n >= 1 && n <= 100 && !won) { setLog([...log, n]); setG('') } }
  return (
    <div className={s.card}>
      <div className={s.range}><i style={{ left: `${lo}%`, right: `${101 - hi}%` }} />{log.map((n, i) => <b key={i} className={n === secret ? s.hit : ''} style={{ left: `${n}%` }}>{n}</b>)}</div>
      <form className={s.row} onSubmit={guess}>
        <label className={s.field}>Your guess <input inputMode="numeric" value={g} onChange={(e) => setG(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="50" /></label>
        <button className={s.main} disabled={won}>Guess</button>
        <button type="button" className={s.link} onClick={() => { setSecret(1 + Math.floor(Math.random() * 100)); setLog([]) }}>New game</button>
      </form>
      <p className={s.say} role="status">{!log.length ? 'I am thinking of a number from 1 to 100. The light bar shows where it can still be.' : won ? `Correct! ${log.length} ${log.length === 1 ? 'try' : 'tries'}. The clever way never needs more than 7.` : last < secret ? `Higher than ${last}. It is between ${lo + 1} and ${hi - 1}.` : `Lower than ${last}. It is between ${lo + 1} and ${hi - 1}.`}</p>
    </div>
  )
}
