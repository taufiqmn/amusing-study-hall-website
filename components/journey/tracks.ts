import type { L } from '@/lib/lang'
import { explainC, loadC, runC } from '@/lib/cc'
import { explainError, loadPython, runPython, type PyError, type PyResult } from '@/lib/py'
import { C } from './c'
import { PYTHON } from './python'
import type { Stop } from './types'

// The journeys. Both use the same road map and the same player; only the lessons and the
// thing that runs the code are different.

export type JourneyId = 'python' | 'c'
export type Journey = {
  id: JourneyId; name: string; stops: Stop[]; count: number
  title: L; lead: L; end: { href: string; label: L }
  run: (code: string, stdin?: string[]) => Promise<PyResult>; load: () => Promise<void>; explain: (e: PyError) => L
}
/** titles of the notes, so a stop can open its lesson wherever it stands in the course */
const NOTES: Record<JourneyId, string[]> = {
  python: ['Your First Python Program', 'Variables and Data Types', 'Operators', 'Strings', 'Lists and Tuples', 'Dictionaries and Sets', 'If, Elif and Else', 'Loops', 'Functions and Recursion', 'Project: Guess the Number'],
  c: ['Installing Code::Blocks', 'Basic Code Syntax', 'How Code Runs', 'Data Types and Variables', 'Input and Output', 'Operators in C', 'If, Else and Switch', 'Loops in C', 'Functions in C', 'Arrays in C', 'Strings in C', 'Pointers', 'Structures', 'Files and Dynamic Memory'],
}
export const notesHref = (id: JourneyId, lesson: number) => `/journey/notes?lang=${id}&lesson=${encodeURIComponent(NOTES[id][lesson - 1] ?? '')}`
const count = (s: Stop[]) => s.reduce((n, x) => n + x.steps.length, 0)
export const JOURNEYS: Record<JourneyId, Journey> = {
  python: {
    id: 'python', name: 'Python', stops: PYTHON, count: count(PYTHON), run: runPython, load: loadPython, explain: explainError,
    title: { en: 'Python, one small win at a time', bn: 'Python, ছোট ছোট জয়ে' },
    lead: { en: 'Write real code here, get it checked at once, and light {n} stars on the way to your own game.', bn: 'এখানেই সত্যিকারের কোড লেখো, সাথে সাথে ঠিক-ভুল জানো, আর নিজের গেম বানানোর পথে {n}টা তারা জ্বালাও।' },
    end: { href: '/practice', label: { en: 'Play the practice game', bn: 'অনুশীলনের গেম খেলো' } },
  },
  c: {
    id: 'c', name: 'C', stops: C, count: count(C), run: runC, load: loadC, explain: explainC,
    title: { en: 'C, from the first line to pointers', bn: 'C, প্রথম লাইন থেকে pointer পর্যন্ত' },
    lead: { en: 'Small steps, real C code, checked at once in this page. {n} stars are waiting for you.', bn: 'ছোট ছোট ধাপ, সত্যিকারের C কোড, এই পাতাতেই সাথে সাথে যাচাই। {n}টা তারা তোমার অপেক্ষায়।' },
    end: { href: '/journey/notes?lang=c', label: { en: 'Go deeper in the C notes', bn: 'C নোটে আরও গভীরে যাও' } },
  },
}
export const journeyOf = (s: string | null): Journey => JOURNEYS[s === 'c' ? 'c' : 'python']
export const journeyHref = (id: JourneyId, stop?: string) => { const q = [id === 'c' && 'lang=c', stop && `stop=${stop}`].filter(Boolean).join('&'); return `/journey${q ? `?${q}` : ''}` }
