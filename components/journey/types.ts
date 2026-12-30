import type { L, Text } from '@/lib/lang'

// One stop of a journey is a list of small steps. The player (JourneyPlayer.tsx) knows
// how to show each kind. Expected output is never written here: it is made by running
// `answer`, so a task and its check can't disagree.

type Code = {
  code?: string            // what is in the editor at the start
  answer: string           // one correct program
  stdin?: string[][]       // typed answers for input(); one list per test
  must?: { re: string; say: L }[]   // the code has to contain this, e.g. a for loop
  free?: boolean           // any output counts, for "print your own name"
  hints: L[]
}
export type JStep = { id: string } & (
  | { k: 'read'; title: L; text: L[]; code?: string }
  | { k: 'install'; title: L; text: L[] }
  | ({ k: 'type'; title: L; text: L[]; after?: L } & Code)      // the code is shown, type it
  | ({ k: 'write'; ask: L } & Code)                             // only the question
  | ({ k: 'fix'; ask: L } & Code)                               // a broken program
  | { k: 'mcq'; ask: L; code?: string; options: Text[]; right: number; why: L }
  | { k: 'predict'; ask?: L; code: string; why: L }             // what will it print?
  | { k: 'order'; ask: L; lines: string[]; why: L }             // drag the lines into order
  | { k: 'own'; title: L; text: L[]; code?: string; tasks: L[] } // on their own computer
)
export type Stop = { id: string; title: L; line: L; lesson?: number; steps: JStep[] }
