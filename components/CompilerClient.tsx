'use client'

import Tx from '@/components/ui/Tx'
import { useEffect, useState, type KeyboardEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import Footer from '@/components/Footer'
import ui from '@/components/ui/Glass.module.css'
import { LiquidTabs } from '@/components/ui/Liquid'
import { getProgram, type Style, type Topic } from '@/components/interactive/ds/snippets'
import { BASICS } from '@/components/interactive/ds/basics'
import { ALGOS } from '@/components/interactive/ds/sorts'
import { RUN_LANGS, runCode, type RunLang, type RunResult } from '@/lib/run-code'
import styles from './Compiler.module.css'

const HELLO: Record<RunLang, string> = {
  c: '#include <stdio.h>\n\nint main() {\n    printf("Hello, Amusing Study Hall!\\n");\n    return 0;\n}\n',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, Amusing Study Hall!" << endl;\n    return 0;\n}\n',
  java: 'class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Amusing Study Hall!");\n    }\n}\n',
  python: 'print("Hello, Amusing Study Hall!")\n',
}
type Example = 'hello' | Topic
const EXAMPLES: { id: Example; label: string }[] = [
  { id: 'hello', label: 'Hello world' }, { id: 'stack', label: 'Stack' }, { id: 'queue', label: 'Queue' }, { id: 'circular', label: 'Circular queue' },
  ...BASICS,
  ...ALGOS.map((a) => ({ id: a.id, label: `${a.label} sort` })),
]

// size means something different in each example: places, disks, or the number to look for
const fit = (ex: Example, n: number) => (ex === 'array' ? Math.max(5, Math.min(10, n === 5 ? 8 : n)) : ex === 'linear' || ex === 'binary' ? (n > 8 || n === 4 ? n : 47) : ex === 'huffman' ? n : ex === 'queens' ? (n > 8 ? 16 : n > 5 ? 8 : 4) : ex === 'hanoi' ? Math.max(1, Math.min(8, n)) : Math.max(2, Math.min(8, n)))
const sample = (ex: Example, lang: RunLang, style: Style, n: number, nums?: number[]) => {
  const size = fit(ex, n)
  return ex === 'hello' ? HELLO[lang] : getProgram(ex, style, lang, size, nums) ?? getProgram(ex, 'scratch', lang, size, nums) ?? HELLO[lang]
}

const HEADLINE: Record<RunResult['kind'], string> = {
  ok: 'Output', compile: 'The code did not compile', runtime: 'The program stopped with an error', service: 'Nothing was run',
}

export default function CompilerClient() {
  // /compiler?lang=c&example=stack opens that program
  const q = useSearchParams()
  const [lang, setLang] = useState<RunLang>(() => RUN_LANGS.find((l) => l.id === q.get('lang'))?.id ?? 'c')
  const [example, setExample] = useState<Example>(() => EXAMPLES.find((e) => e.id === q.get('example'))?.id ?? 'hello')
  const [style] = useState<Style>(() => (q.get('style') === 'builtin' ? 'builtin' : 'scratch'))
  const [size] = useState(() => Math.max(0, Math.min(99, Math.round(Number(q.get('size') ?? 5)) || 5)))
  const [nums] = useState(() => { const n = (q.get('nums') || '').split('-').map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 99).slice(0, 10); return n.length > 2 ? n : undefined })
  const [code, setCode] = useState(() => sample(example, lang, style, size, nums))
  const [stdin, setStdin] = useState('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult | null>(null)

  // "Change it" in a lesson leaves the code in this tab's storage
  useEffect(() => {
    if (q.get('from') !== 'lesson') return
    try {
      const saved = JSON.parse(sessionStorage.getItem('ash-code') || 'null')
      if (!saved?.code) return
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage exists only in the browser
      setCode(saved.code); setStdin(saved.stdin || '')
    } catch {}
  }, [q])

  const load = (ex: Example, l: RunLang) => {
    const edited = code !== sample(example, lang, style, size, nums)
    if (edited && !window.confirm('Replace your code with a new example?')) return
    setExample(ex); setLang(l); setCode(sample(ex, l, style, size, nums)); setResult(null)
  }

  const run = async () => {
    if (running) return
    setRunning(true)
    setResult(null)
    setResult(await runCode(lang, code, stdin))
    setRunning(false)
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return }
    // Tab indents. Shift+Tab still moves focus out for keyboard users.
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      const el = e.currentTarget
      el.setRangeText('    ', el.selectionStart, el.selectionEnd, 'end')
      setCode(el.value)
    }
  }

  return (
    <div className={ui.wrap}>
      <h1 className={ui.title}><Tx>Compiler</Tx></h1>
      <p className={ui.lead}><Tx>Write a program and run it here. Start from an example or paste your own.</Tx></p>

      <div className={styles.bar}>
        <LiquidTabs label="Language" active={RUN_LANGS.findIndex((l) => l.id === lang)}>
          {RUN_LANGS.map((l) => <button key={l.id} type="button" data-tab aria-pressed={lang === l.id} onClick={() => l.id !== lang && load(example, l.id)}>{l.label}</button>)}
        </LiquidTabs>
        <label className={styles.example}>
          <Tx>Example</Tx>
          <select value={example} onChange={(e) => load(e.target.value as Example, lang)}>
            {EXAMPLES.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </label>
        <button type="button" className={styles.run} onClick={run} disabled={running}><Tx>{running ? 'Running…' : 'Run'}</Tx></button>
      </div>

      <div className={styles.split}>
        <textarea className={styles.editor} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={onKey} spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-label="Code editor. Tab indents, Shift+Tab leaves." />
        <div className={styles.side}>
          <section className={`${ui.glass} ${styles.panel}`}>
            <label htmlFor="stdin"><Tx>Input for the program</Tx></label>
            <textarea id="stdin" rows={3} value={stdin} onChange={(e) => setStdin(e.target.value)} spellCheck={false} placeholder="One value per line, only if your code reads input" />
          </section>
          <section className={`${ui.glass} ${styles.panel} ${styles.out} ${result && result.kind !== 'ok' ? styles.bad : ''}`} aria-live="polite">
            <h2>{result ? HEADLINE[result.kind] : 'Output'}</h2>
            {running && <p><Tx>Sending your code to the compiler…</Tx></p>}
            {!running && !result && <p><Tx>Press Run, or Ctrl + Enter, to see what your program prints.</Tx></p>}
            {result?.stdout && <pre>{result.stdout}</pre>}
            {result?.errors && <pre className={styles.err}>{result.errors}</pre>}
            {result && !result.stdout && !result.errors && <p><Tx>The program ran and printed nothing.</Tx></p>}
          </section>
        </div>
      </div>
      <p className={styles.fine}><Tx>Programs run on Wandbox, a free public service. Don&apos;t paste passwords or private code.</Tx></p>
      <Footer />
    </div>
  )
}
