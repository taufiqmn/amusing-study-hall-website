'use client'

import Name from '@/components/ui/Name'
import { both, setLang, useLang } from '@/lib/lang'
import Tx from '@/components/ui/Tx'
import React from 'react'

// ============================================================
// StoryLesson — presentation-style lesson engine.
// Matches the SystemOfEquations chalkboard style:
//   hero → 📓 Class Notes | 🧩 Quizzes | 📝 Long Question tabs
//   (top AND bottom) → numbered story chapters with think-boxes,
//   comparison cards, clickable case explorers, inline checkpoints
//   and embedded interactive machines.
//
// Driven entirely by JSON in lessons.sections:
//   [{ "type": "story", "hero": {...}, "chapters": [...], "long": [...] }]
// ============================================================

import { useEffect, useRef, useState } from 'react'
import Quiz from '@/components/Quiz'
import ArrayVisualizer from '@/components/interactive/ArrayVisualizer'
import ComplexityLab from '@/components/interactive/ComplexityLab'
import SortVisualizer from '@/components/interactive/SortVisualizer'
import SearchVisualizer from '@/components/interactive/SearchVisualizer'
import StackVisualizer from '@/components/interactive/StackVisualizer'
import StackPlayground from '@/components/interactive/StackPlayground'
import QueuePlayground from '@/components/interactive/QueuePlayground'
import SqlPlayground from '@/components/interactive/SqlPlayground'
import SqlChallenge from '@/components/interactive/SqlChallenge'
import GaussianSolver from '@/components/interactive/GaussianSolver'
import JoinVisualizer from '@/components/interactive/JoinVisualizer'
import CramersRule from '@/components/interactive/CramersRule'
import CramersChallenge from '@/components/interactive/CramersChallenge'
import GaussianChallenge from '@/components/interactive/GaussianChallenge'
import RelAlgebra from '@/components/interactive/RelAlgebra'
import QueryTracer from '@/components/interactive/QueryTracer'
import CircularQueueRing from '@/components/interactive/CircularQueueRing'
import QueueTicketAnim from '@/components/interactive/QueueTicketAnim'
import InfixConvertLab from '@/components/interactive/InfixConvertLab'
import StackAutoPlay from '@/components/interactive/StackAutoPlay'
import StackOpDemo from '@/components/interactive/StackOpDemo'
import CircularQueueLab from '@/components/interactive/CircularQueueLab'
import CodeTryBox from '@/components/CodeTryBox'
import QueueVisualizer from '@/components/interactive/QueueVisualizer'
import LinkedListVisualizer from '@/components/interactive/LinkedListVisualizer'
import InfixPostfixLab from '@/components/interactive/InfixPostfixLab'
import HanoiVisualizer from '@/components/interactive/HanoiVisualizer'
import { LEARN } from '@/components/interactive/learn'
import RunBlock from '@/components/RunBlock'
import CodePair from '@/components/CodePair'
import dynamic from 'next/dynamic'
import { LiquidTabs } from '@/components/ui/Liquid'
import styles from './StoryLesson.module.css'

const ToolWatch = dynamic(() => import('@/components/challenge/Watch'), { ssr: false })
const ToolTry = dynamic(() => import('@/components/challenge/InLesson'), { ssr: false })

const INTERACTIVE: Record<string, React.ComponentType<any>> = {
  ...LEARN,
  // { name: 'watch' | 'try', props: { tool: 'graph', only: ['bfs'] } }: any tool that has a "Try it yourself"
  watch: ToolWatch,
  try: ToolTry,
  'array-visualizer': ArrayVisualizer,
  'complexity-lab': ComplexityLab,
  'sort-visualizer': SortVisualizer,
  'search-visualizer': SearchVisualizer,
  'stack-visualizer': StackVisualizer,
  'stack-playground': StackPlayground,
  'queue-playground': QueuePlayground,
  'sql-playground': SqlPlayground,
  'sql-challenge': SqlChallenge,
  'gaussian-solver': GaussianSolver,
  'join-visualizer': JoinVisualizer,
  'cramers-rule': CramersRule,
  'gauss-jordan': (p: any) => <GaussianSolver {...p} method="rref" />,
  'rel-algebra': RelAlgebra,
  'query-tracer': QueryTracer,
  'circular-queue-ring': CircularQueueRing,
  'queue-ticket-anim': QueueTicketAnim,
  'infix-convert-lab': InfixConvertLab,
  'stack-autoplay': StackAutoPlay,
  'stack-op-demo': StackOpDemo,
  'circular-queue-lab': CircularQueueLab,
  'queue-visualizer': QueueVisualizer,
  'linkedlist-visualizer': LinkedListVisualizer,
  'infix-postfix-lab': InfixPostfixLab,
  'hanoi-visualizer': HanoiVisualizer,
  'queens-visualizer': dynamic(() => import('@/components/interactive/QueensVisualizer'), { ssr: false }),
  'huffman-visualizer': dynamic(() => import('@/components/interactive/HuffmanVisualizer'), { ssr: false }),
}

const CASE_COLORS: Record<string, string> = { teal: '#4FC3A1', coral: '#e25c5c', gold: '#F3CB4B', accent: 'var(--accent)' }

// Mini markup: **gold highlight** __teal highlight__ `code chip`

// ---- Bengali toggle ----
// Class notes only. Every text field may carry a `bn` twin:
//    {"b":"p","text":"English…","bn":"বাংলা…"}
// Missing bn -> falls back to English, so migration can be lesson-by-lesson.
const LangCtx = React.createContext<'en' | 'bn'>('en')

function useT() {
  const lang = React.useContext(LangCtx)
  return (en?: string, bn?: string) => (lang === 'bn' && bn ? bn : en)
}

// Accepts any YouTube URL form and returns a privacy-friendly embed URL.
//   youtu.be/ID · watch?v=ID · /embed/ID · /shorts/ID · already-an-embed
function ytEmbed(url: string): string | null {
  if (!url) return null
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([\w-]{6,})/,
    /(?:youtu\.be\/)([\w-]{6,})/,
    /(?:youtube(?:-nocookie)?\.com\/embed\/)([\w-]{6,})/,
    /(?:youtube\.com\/shorts\/)([\w-]{6,})/,
  ]
  for (const re of patterns) {
    const m = url.match(re)
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1`
  }
  return null   // not a YouTube URL: caller falls back to a plain link
}

/** text that may carry both languages, without any markup */
function Plain({ children }: { children: string }) { return <>{both(children, React.useContext(LangCtx))}</> }

function Rich({ text: raw }: { text: string }) {
  const text = both(raw, React.useContext(LangCtx))
  const parts = text.split(/(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**')) return <strong key={i} className={styles.hl}>{p.slice(2, -2)}</strong>
        if (p.startsWith('__')) return <strong key={i} className={styles.hl2}>{p.slice(2, -2)}</strong>
        if (p.startsWith('`')) return <code key={i} className={styles.chip}>{p.slice(1, -1)}</code>
        return <span key={i}>{p}</span>
      })}
    </>
  )
}

function MiniMatrix({ rows, highlightCol, augCol, label }: { rows: string[][]; highlightCol?: number; augCol?: number; label?: string }) {
  return (
    <div className={styles.matrixEqItem}>
      {label && <p className={styles.matrixEqLabel}>{label}</p>}
      <div className={styles.matrix}>
        <span className={styles.bracket} aria-hidden="true" />
        <div className={styles.mBody}>
          {rows.map((row, r) => (
            <div key={r} className={styles.mRow}>
              {row.map((v, c) => (
                <React.Fragment key={c}>
                  {augCol !== undefined && c === augCol && <span className={styles.mAugBar} aria-hidden="true" />}
                  <span className={`${styles.mCell} ${highlightCol === c ? styles.matrixEqHi : ''} ${augCol !== undefined && c >= augCol ? styles.mAugCell : ''}`}>{v}</span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
        <span className={styles.bracket} aria-hidden="true" />
      </div>
    </div>
  )
}

function Checkpoint({ q, options, correct, explain }: { q: string; options: any[]; correct: number; explain: string }) {
  const [picked, setPicked] = useState<number | null>(null)
  const answered = picked !== null
  return (
    <div className={styles.check}>
      <p className={styles.checkTag}><Tx>Quick check</Tx></p>
      <p className={styles.checkQ}><Rich text={q} /></p>
      <div className={styles.checkOpts}>
        {options.map((o, i) => (
          <button
            key={i}
            onClick={() => !answered && setPicked(i)}
            className={`${styles.checkOpt} ${typeof o === 'object' && o !== null ? styles.checkOptMatrix : ''} ${answered && i === correct ? styles.optRight : ''} ${answered && i === picked && i !== correct ? styles.optWrong : ''}`}
          >
            {typeof o === 'object' && o !== null
              ? <MiniMatrix rows={o.matrix} augCol={o.augCol} />
              : typeof o !== 'string' ? o : /`|\*\*[^*]+\*\*/.test(o) ? <Rich text={o} /> : <Plain>{o}</Plain>}
          </button>
        ))}
      </div>
      {answered && (
        <p className={styles.checkExplain}>
          <b><Tx>{picked === correct ? 'Yes. ' : 'Not this time. '}</Tx></b>
          <Rich text={explain} />
        </p>
      )}
    </div>
  )
}

function CompareToggle({ block }: { block: any }) {
  const [open, setOpen] = useState(false)
  const t = useT()
  return (
    <div className={styles.compareWrap}>
      <button className={styles.compareBtn} onClick={() => setOpen(o => !o)}>
        {open ? '▾' : '▸'} {t(block.buttonLabel, block.buttonLabelBn)}
      </button>
      {open && (
        <div className={styles.compareBody}>
          <div className={styles.matrixEqRow}>
            <MiniMatrix rows={block.left.rows} augCol={block.left.augCol} label={t(block.left.label, block.left.labelBn)} />
            <span className={styles.matrixEqOp}>vs</span>
            <MiniMatrix rows={block.right.rows} augCol={block.right.augCol} label={t(block.right.label, block.right.labelBn)} />
          </div>
          {block.note && <p className={styles.compareNote}><Rich text={t(block.note, block.noteBn)!} /></p>}
        </div>
      )}
    </div>
  )
}

function CasesExplorer({ items }: { items: { label: string; content: string; verdict: string; color?: string }[] }) {
  const [active, setActive] = useState(0)
  const cur = items[active]
  const color = CASE_COLORS[cur.color || 'accent'] || 'var(--accent)'
  return (
    <div className={styles.cases}>
      <div className={styles.caseBtns}>
        {items.map((it, i) => (
          <button key={i} onClick={() => setActive(i)} className={`${styles.caseBtn} ${i === active ? styles.caseBtnActive : ''}`}>
            {it.label}
          </button>
        ))}
      </div>
      <pre className={styles.caseContent} style={{ borderColor: color }}>{cur.content}</pre>
      <p className={styles.caseVerdict} style={{ color }}>▸ <Rich text={cur.verdict} /></p>
    </div>
  )
}

// Click-to-reveal troubleshooting card. Used in the install lesson:
// "It won't connect" -> click -> the fix.
function RevealCard({ q, a, code }: { q: string; a: string; code?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={styles.revealCard}>
      <button className={styles.revealQ} onClick={() => setOpen(o => !o)}>
        <span>{open ? '▾' : '▸'} <Plain>{q}</Plain></span>
        <span className={styles.revealHint}>{open ? '' : <Tx>click to see the answer</Tx>}</span>
      </button>
      {open && (
        <div className={styles.revealA}>
          <Rich text={a} />
          {code && <pre className={styles.code}>{code}</pre>}
        </div>
      )}
    </div>
  )
}

function ChapterBlock({ block }: { block: any }) {
  const t = useT()
  switch (block.b) {
    case 'p':
      return <p className={styles.p}><Rich text={t(block.text, block.bn)!} /></p>
    case 'eq': {
      // Single-line: centered math (matrix lessons).
      // Multi-line: preserve whitespace, left-align (ASCII tables, diagrams).
      const eqText = t(block.text, block.bn)!
      const multiline = typeof eqText === 'string' && eqText.includes('\n')
      return multiline
        ? <pre className={styles.eqBlock}>{eqText}</pre>
        : <div className={styles.eq}>{eqText}</div>
    }
    // Real matrices — rendered as DOM rows with CSS-drawn brackets, never ASCII
    // text alignment. parts: matrix parts {label, rows, highlightCol?, augCol?, det?}
    // alternating with operator parts {op: "="}.
    case 'matrixeq': {
      return (
        <div className={styles.matrixEqRow}>
          {block.parts.map((p: any, i: number) => {
            if (p.op !== undefined) return <span key={i} className={styles.matrixEqOp}>{p.op}</span>
            return (
              <div key={i}>
                <MiniMatrix rows={p.rows} highlightCol={p.highlightCol} augCol={p.augCol} label={p.label} />
                {p.det !== undefined && <p className={styles.matrixEqDet}>det = {p.det}</p>}
              </div>
            )
          })}
        </div>
      )
    }
    // A row of several LABELLED matrices (A, B, C, D...) for "which of these
    // is X" comparison questions — e.g. spot-the-echelon-form.
    case 'matrixgrid': {
      return (
        <div className={styles.matrixGridRow}>
          {block.items.map((it: any, i: number) => (
            <MiniMatrix key={i} rows={it.rows} augCol={it.augCol} highlightCol={it.highlightCol} label={it.label} />
          ))}
        </div>
      )
    }
    // A button that reveals two matrices side by side for direct comparison
    // (e.g. "matrix form" vs "augmented form" of the same system).
    case 'compareToggle': {
      return <CompareToggle block={block} />
    }
    // Exam-style stacked fractions: x = det(A1)/det(A) = -2/-1 = 2
    case 'fraction': {
      return (
        <div className={styles.fracRow}>
          {block.items.map((it: any, i: number) => (
            <div key={i} className={styles.fracLine}>
              <span className={styles.fracVar}>{it.var} =</span>
              <span className={styles.fracStack}>
                <span className={styles.fracNum}>{it.num}</span>
                <span className={styles.fracBar} />
                <span className={styles.fracDen}>{it.den}</span>
              </span>
              <span className={styles.fracEq}>=</span>
              <span className={styles.fracStack}>
                <span className={styles.fracNum}>{it.numVal}</span>
                <span className={styles.fracBar} />
                <span className={styles.fracDen}>{it.denVal}</span>
              </span>
              <span className={styles.fracEq}>=</span>
              <span className={styles.fracResult}>{it.result}</span>
            </div>
          ))}
        </div>
      )
    }
    case 'run':
    case 'code':
      return (
        <div>
          {block.pair ? <CodePair {...block.pair} stdin={block.stdin} /> : block.lang ? <RunBlock code={block.code} lang={block.lang} out={block.out} stdin={block.stdin} /> : <pre className={styles.code}>{block.code}</pre>}
          {block.caption && <p className={styles.caption}><Rich text={t(block.caption, block.captionBn)!} /></p>}
        </div>
      )
    case 'think':
      return (
        <div className={styles.think}>
          <span className={styles.who}>{block.who || 'Now think —'}</span> <Rich text={t(block.text, block.bn)!} />
        </div>
      )
    case 'cards':
      return (
        <div className={styles.cardsGrid}>
          {block.items.map((c: any, i: number) => (
            <div key={i} className={styles.progCard}>
              <div className={styles.cardLabel}><Plain>{String(c.label)}</Plain></div>
              {c.body && <div className={styles.cardBody}><Rich text={c.body} /></div>}
              {c.verdict && <div className={styles.cardVerdict}><Rich text={c.verdict} /></div>}
            </div>
          ))}
        </div>
      )
    case 'list': {
      const bnActive = t('en','bn') === 'bn'
      const items = bnActive && block.itemsBn?.length ? block.itemsBn : block.items
      return (
        <ul className={styles.list}>
          {items.map((it: string, i: number) => <li key={i}><Rich text={it} /></li>)}
        </ul>
      )
    }
    case 'video': {
      const src = ytEmbed(block.url)
      if (!src) {
        return block.url
          ? <p className={styles.p}><a href={block.url} target="_blank" rel="noopener noreferrer">▶ Watch the video</a></p>
          : null
      }
      return (
        <div className={styles.videoWrap}>
          {block.title && <p className={styles.videoTitle}>🎬 <Rich text={block.title} /></p>}
          <div className={styles.videoFrame}>
            <iframe
              src={src}
              title={block.title || 'Lesson video'}
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          {block.caption && <p className={styles.videoCaption}><Rich text={block.caption} /></p>}
        </div>
      )
    }
    case 'img': {
      const items = block.items || [{ src: block.src, alt: block.alt, caption: block.caption, captionBn: block.captionBn }]
      return (
        <div className={items.length > 1 ? styles.imgPair : styles.imgSolo}>
          {items.map((im: any, i: number) => (
            <figure key={i} className={styles.figure}>
              <img src={im.src} alt={im.alt || ''} className={styles.img} loading="lazy" />
              {(im.caption || im.captionBn) && (
                <figcaption className={styles.figCap}><Rich text={t(im.caption, im.captionBn)!} /></figcaption>
              )}
            </figure>
          ))}
        </div>
      )
    }
    case 'reveal': {
      return <RevealCard
        q={t(block.q, block.qBn)!}
        a={t(block.a, block.aBn)!}
        code={block.code}
      />
    }
    case 'note':
      return <div className={styles.note}><Rich text={t(block.text, block.bn)!} /></div>
    case 'cases':
      return <CasesExplorer items={block.items} />
    case 'check':
      return <Checkpoint q={block.q} options={block.options} correct={block.correct} explain={block.explain} />
    case 'interactive': {
      const Tool = INTERACTIVE[block.name]
      if (!Tool) return null
      return (
        <div className={styles.toolWrap}>
          {block.caption && <p className={styles.toolCaption}><Rich text={block.caption} /></p>}
          <Tool {...(block.props || {})} />
        </div>
      )
    }
    default:
      return null
  }
}

function LongQuestions({ items }: { items: any[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const diffColor: Record<string, string> = { easy: '#4FC3A1', medium: '#F3CB4B', hard: '#e25c5c' }
  if (!items || items.length === 0) {
    return <p className={styles.p} style={{ textAlign: 'center', opacity: 0.6 }}><Tx>Long questions for this lesson are coming soon.</Tx></p>
  }
  return (
    <div>
      {items.map((lq, i) => (
        <div key={i} className={styles.longCard}>
          <div className={styles.longHead}>
            <span className={styles.longDiff} style={{ background: diffColor[lq.difficulty] || 'var(--accent)' }}><Tx>{lq.difficulty}</Tx></span>
            <p className={styles.longQ}><Rich text={lq.q} /></p>
          </div>
          {lq.mode === 'matrix' ? (
            <GaussianChallenge
              expected={lq.matrixExpected}
              answerType={lq.answerType || 'unique'}
              solutionMatrix={lq.solutionMatrix}
            />
          ) : lq.mode === 'cramer' ? (
            <CramersChallenge
              A={lq.cramerA}
              B={lq.cramerB}
              expected={lq.matrixExpected}
            />
          ) : lq.mode === 'sql' ? (
            <SqlChallenge
              id={lq.id || `lq-${i}`}
              seed={lq.seed || ''}
              task=""
              expected={lq.expected || ''}
              starter={lq.starter || ''}
              solution={lq.solutionCode || ''}
            />
          ) : lq.tryCode === true ? (
            <CodeTryBox
              starter={lq.starter || ''}
              stdin={lq.stdin || ''}
              expected={lq.expected}
              defaultLang={lq.lang}
              starters={lq.starters}
            />
          ) : null}
          <button className={styles.revealBtn} onClick={() => setOpen(open === i ? null : i)}>
            <Tx>{open === i ? 'Hide solution' : 'Show the solution'}</Tx>
          </button>
          {open === i && (
            <div className={styles.longSolution}>
              {(lq.steps || []).map((st: string, j: number) => (
                <p key={j} className={styles.longStep}><b><Tx>Step</Tx> {j + 1}.</b> <Rich text={st} /></p>
              ))}
              {lq.pair ? <CodePair {...lq.pair} stdin={lq.stdin} /> : lq.solutionCode && (
                lq.lang ? <RunBlock code={lq.solutionCode} lang={lq.lang} out={lq.expected} stdin={lq.stdin} /> : <pre className={styles.code}>{lq.solutionCode}</pre>
              )}
              {lq.answer && <p className={styles.longAnswer}><Rich text={lq.answer} /></p>}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// Little drops beside the text. Each fills with colour when you reach its chapter.
function ChapterRail({ titles }: { titles: string[] }) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    let raf = 0
    const look = () => {
      raf = 0
      let n = 0
      titles.forEach((_, i) => { const r = document.getElementById(`part-${i + 1}`)?.getBoundingClientRect(); if (r && r.top < window.innerHeight * 0.45) n = i })
      setAt(n)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(look) }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [titles])
  return (
    <nav className={styles.rail} aria-label="Parts of this lesson">
      {titles.map((t, i) => (
        <a key={i} href={`#part-${i + 1}`} aria-current={i === at ? 'step' : undefined} className={`${i <= at ? styles.railDone : ''} ${i === at ? styles.railNow : ''}`}><i /><span>{t}</span></a>
      ))}
    </nav>
  )
}

const TABS = [['notes', 'Notes'], ['quiz', 'Quiz'], ['long', 'Practice']] as const

export default function StoryLesson({ data, lessonId }: { data: any; lessonId: string }) {
  const lang = useLang()
  const [tab, setTab] = useState<'notes' | 'quiz' | 'long'>('notes')
  const top = useRef<HTMLDivElement>(null)
  const chapters: any[] = data.chapters || []
  const titles = React.useMemo(() => chapters.map((c) => both(String(lang === 'bn' && c.titleBn ? c.titleBn : c.title || ''), lang).replace(/[*_`]/g, '')), [chapters, lang])
  // offer Bangla only when this lesson really has Bangla notes
  const hasBn = React.useMemo(() => /"(bn|titleBn|itemsBn)":|‖/.test(JSON.stringify(chapters)), [chapters])

  const show = (t: typeof tab, scroll = false) => { setTab(t); if (scroll) top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const tabs = (scroll: boolean) => (
    <LiquidTabs label="Lesson sections" active={TABS.findIndex(([k]) => k === tab)}>
      {TABS.map(([k, name]) => <button key={k} type="button" data-tab aria-pressed={tab === k} onClick={() => show(k, scroll)}><Tx>{name}</Tx></button>)}
    </LiquidTabs>
  )

  return (
    <LangCtx.Provider value={lang}>
      <div className={styles.wrap}>
        {tab === 'notes' && titles.length > 1 && <ChapterRail titles={titles} />}
        <div className={styles.hero}>
          <div className={styles.heroTop}>
            {data.hero?.eyebrow && <span className={styles.eyebrow}><Plain>{data.hero.eyebrow}</Plain></span>}
            {hasBn && <button type="button" className={styles.langBtn} onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}>{lang === 'en' ? 'বাংলায় পড়ো' : 'Read in English'}</button>}
          </div>
          <h1 className={styles.title}>{lang === 'bn' && data.hero?.titleBn ? data.hero.titleBn : <Name>{both(data.hero?.title ?? '', 'en')}</Name>}</h1>
          {data.hero?.sub && <p className={styles.sub}><Rich text={data.hero.sub} /></p>}
        </div>

        <div ref={top} className={styles.tabbar}>{tabs(false)}</div>

        {tab === 'notes' && (
          <>
            {data.hero?.gist && <section className={styles.gist} lang="bn"><h2>সংক্ষেপে</h2><p>{data.hero.gist}</p></section>}
            {chapters.map((ch, i) => (
              <section key={i} id={`part-${i + 1}`} className={styles.section}>
                {ch.tag && <span className={styles.tag}>{lang === 'bn' && ch.tagBn ? ch.tagBn : ch.tag}</span>}
                <h2 className={styles.h2}><Rich text={lang === 'bn' && ch.titleBn ? ch.titleBn : ch.title} /></h2>
                {(ch.blocks || []).map((b: any, j: number) => <ChapterBlock key={j} block={b} />)}
              </section>
            ))}
          </>
        )}

        {tab === 'quiz' && <div className={styles.quizWrap}><Quiz lessonId={lessonId} /></div>}
        {tab === 'long' && <LongQuestions items={data.long} />}

        {tab === 'notes' && <div className={styles.tabbarEnd}>{tabs(true)}</div>}
      </div>
    </LangCtx.Provider>
  )
}
