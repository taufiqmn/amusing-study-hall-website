// The five sorting algorithms: the code people read, and a recording of every step.
// Both use the same tags, so the lit line is always the line that is really running.
// Plain arrays, plain functions, no pointers.

import type { Lang } from './snippets'

export type Algo = 'bubble' | 'selection' | 'insertion' | 'quick' | 'merge'
export const ALGOS: { id: Algo; label: string; idea: string; bn: string; best: string; usual: string; worst: string; tip: string }[] = [
  { id: 'bubble', label: 'Bubble', idea: 'Compare two neighbours and swap them if they are in the wrong order. After each pass the biggest number left has reached the end.', bn: 'পাশাপাশি দুটো সংখ্যা তুলনা করো, বাম পাশেরটা বড় হলে জায়গা বদলাও। প্রতি পাসে সবচেয়ে বড় সংখ্যাটা শেষে চলে যায়।', best: 'n²', usual: 'n²', worst: 'n²', tip: 'Easiest to learn, slow for long lists.' },
  { id: 'selection', label: 'Selection', idea: 'Look through everything that is left, find the smallest number, and put it at the front. Then do the same with the rest.', bn: 'বাকি সংখ্যাগুলোর মধ্যে সবচেয়ে ছোটটা খুঁজে বের করো, তারপর সেটাকে সামনে বসাও। এভাবে বাকিগুলোর সাথেও করো।', best: 'n²', usual: 'n²', worst: 'n²', tip: 'Very few swaps, but always the same number of comparisons.' },
  { id: 'insertion', label: 'Insertion', idea: 'Like sorting playing cards in your hand: pick up the next card, slide the bigger ones to the right, and drop it into the gap.', bn: 'হাতে তাস সাজানোর মতো: পরের তাসটা তোলো, বড়গুলোকে ডানে সরাও, তারপর ফাঁকা জায়গায় বসাও।', best: 'n', usual: 'n²', worst: 'n²', tip: 'Great when the list is short or almost sorted.' },
  { id: 'quick', label: 'Quick', idea: 'Choose one number, the pivot. Move smaller numbers to its left, bigger ones to its right. The pivot is now home, so sort each side the same way.', bn: 'একটা সংখ্যাকে pivot ধরো। ছোটগুলো তার বামে, বড়গুলো ডানে পাঠাও। pivot তখন ঠিক জায়গায়। এরপর দুই পাশ একইভাবে সাজাও।', best: 'n log n', usual: 'n log n', worst: 'n²', tip: 'Usually the fastest here, but a bad pivot makes it slow.' },
  { id: 'merge', label: 'Merge', idea: 'Cut the list in half until every piece has one number. Then join pieces two by two, always taking the smaller front number.', bn: 'লিস্টটা অর্ধেক করতে থাকো যতক্ষণ না প্রতি ভাগে একটা সংখ্যা থাকে। তারপর দুই ভাগ জোড়া দাও, প্রতিবার সামনের ছোট সংখ্যাটা নিয়ে।', best: 'n log n', usual: 'n log n', worst: 'n log n', tip: 'Always fast, but needs a second array.' },
]
export const DEFAULT_NUMS = [38, 27, 43, 9, 82, 10]

/* ------------------------------ CODE ------------------------------ */

const SWAP = `void swapPlaces(int i, int j) {
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
}
`
// The bodies are the same in C, C++ and Java, so they are written once.
const CORE: Record<Algo, string> = {
  bubble: `void bubbleSort() {
    for (int pass = 0; pass < SIZE - 1; pass++) {      //@pass
        for (int j = 0; j < SIZE - 1 - pass; j++) {
            if (a[j] > a[j + 1]) {     //@cmp
                int temp = a[j];       //@swap
                a[j] = a[j + 1];       //@swap
                a[j + 1] = temp;       //@swap
            }
        }                              //@home
    }
}`,
  selection: `void selectionSort() {
    for (int i = 0; i < SIZE - 1; i++) {
        int min = i;                   //@start
        for (int j = i + 1; j < SIZE; j++) {
            if (a[j] < a[min]) {       //@cmp
                min = j;               //@min
            }
        }
        int temp = a[i];               //@swap
        a[i] = a[min];                 //@swap
        a[min] = temp;                 //@swap
    }
}`,
  insertion: `void insertionSort() {
    for (int i = 1; i < SIZE; i++) {
        int key = a[i];                //@key
        int j = i - 1;                 //@key
        while (j >= 0 && a[j] > key) { //@cmp
            a[j + 1] = a[j];           //@shift
            j--;                       //@shift
        }
        a[j + 1] = key;                //@put
    }
}`,
  quick: `${SWAP}
int partition(int low, int high) {
    int pivot = a[high];               //@pivot
    int i = low;                       //@pivot
    for (int j = low; j < high; j++) {
        if (a[j] < pivot) {            //@cmp
            swapPlaces(i, j);          //@swap
            i++;                       //@swap
        }
    }
    swapPlaces(i, high);               //@place
    return i;                          //@place
}

void quickSort(int low, int high) {
    if (low >= high) return;           //@base
    int p = partition(low, high);
    quickSort(low, p - 1);             //@left
    quickSort(p + 1, high);            //@right
}`,
  merge: `void merge(int low, int mid, int high) {
    int i = low;                       //@begin
    int j = mid + 1;                   //@begin
    int k = low;                       //@begin
    while (i <= mid && j <= high) {
        if (a[i] <= a[j]) {            //@cmp
            temp[k] = a[i];            //@takeL
            i++;                       //@takeL
        } else {
            temp[k] = a[j];            //@takeR
            j++;                       //@takeR
        }
        k++;                           //@takeL //@takeR
    }
    while (i <= mid) {                 // left part still has numbers
        temp[k] = a[i];                //@restL
        i++;                           //@restL
        k++;                           //@restL
    }
    while (j <= high) {                // right part still has numbers
        temp[k] = a[j];                //@restR
        j++;                           //@restR
        k++;                           //@restR
    }
    for (int x = low; x <= high; x++) {
        a[x] = temp[x];                //@back
    }
}

void mergeSort(int low, int high) {
    if (low >= high) return;           //@base
    int mid = (low + high) / 2;        //@split
    mergeSort(low, mid);               //@split
    mergeSort(mid + 1, high);          //@split
    merge(low, mid, high);
}`,
}
const CALL: Record<Algo, string> = { bubble: 'bubbleSort()', selection: 'selectionSort()', insertion: 'insertionSort()', quick: 'quickSort(0, SIZE - 1)', merge: 'mergeSort(0, SIZE - 1)' }
const temp = (a: Algo, line: string) => (a === 'merge' ? line + '\n' : '')
const indent = (s: string) => s.split('\n').map((l) => (l ? '    ' + l : l)).join('\n')

const c = (a: Algo) => `#include <stdio.h>

#define SIZE {{SIZE}}

int a[SIZE] = {{{ARR}}};
${temp(a, 'int temp[SIZE];')}
${CORE[a]}

int main() {
    ${CALL[a]};
    for (int i = 0; i < SIZE; i++) {   //@done
        printf("%d ", a[i]);           //@done
    }
    return 0;
}`
const cpp = (a: Algo) => `#include <iostream>
using namespace std;

const int SIZE = {{SIZE}};

int a[SIZE] = {{{ARR}}};
${temp(a, 'int temp[SIZE];')}
${CORE[a]}

int main() {
    ${CALL[a]};
    for (int i = 0; i < SIZE; i++) {   //@done
        cout << a[i] << " ";           //@done
    }
    return 0;
}`
const java = (a: Algo) => `class Main {
    static int[] a = {{{ARR}}};
    static final int SIZE = a.length;
${temp(a, '    static int[] temp = new int[SIZE];')}
${indent(CORE[a].replace(/^(void|int) (?=\w+\()/gm, 'static $1 '))}

    public static void main(String[] args) {
        ${CALL[a]};
        for (int i = 0; i < SIZE; i++) {        //@done
            System.out.print(a[i] + " ");       //@done
        }
    }
}`

const PY: Record<Algo, string> = {
  bubble: `def bubble_sort():
    for last in range(SIZE - 1, 0, -1):    #@pass
        for j in range(last):
            if a[j] > a[j + 1]:            #@cmp
                a[j], a[j + 1] = a[j + 1], a[j]  #@swap
        # a[last] is in its place now      #@home

bubble_sort()`,
  selection: `def selection_sort():
    for i in range(SIZE - 1):
        smallest = i                       #@start
        for j in range(i + 1, SIZE):
            if a[j] < a[smallest]:         #@cmp
                smallest = j               #@min
        a[i], a[smallest] = a[smallest], a[i]  #@swap

selection_sort()`,
  insertion: `def insertion_sort():
    for i in range(1, SIZE):
        key = a[i]                         #@key
        j = i - 1                          #@key
        while j >= 0 and a[j] > key:       #@cmp
            a[j + 1] = a[j]                #@shift
            j = j - 1                      #@shift
        a[j + 1] = key                     #@put

insertion_sort()`,
  quick: `def partition(low, high):
    pivot = a[high]                        #@pivot
    i = low                                #@pivot
    for j in range(low, high):
        if a[j] < pivot:                   #@cmp
            a[i], a[j] = a[j], a[i]        #@swap
            i = i + 1                      #@swap
    a[i], a[high] = a[high], a[i]          #@place
    return i                               #@place

def quick_sort(low, high):
    if low >= high:                        #@base
        return                             #@base
    p = partition(low, high)
    quick_sort(low, p - 1)                 #@left
    quick_sort(p + 1, high)                #@right

quick_sort(0, SIZE - 1)`,
  merge: `def merge(low, mid, high):
    i = low                                #@begin
    j = mid + 1                            #@begin
    temp = []                              #@begin
    while i <= mid and j <= high:
        if a[i] <= a[j]:                   #@cmp
            temp.append(a[i])              #@takeL
            i = i + 1                      #@takeL
        else:
            temp.append(a[j])              #@takeR
            j = j + 1                      #@takeR
    temp = temp + a[i:mid + 1]             #@restL
    temp = temp + a[j:high + 1]            #@restR
    a[low:high + 1] = temp                 #@back

def merge_sort(low, high):
    if low >= high:                        #@base
        return                             #@base
    mid = (low + high) // 2                #@split
    merge_sort(low, mid)                   #@split
    merge_sort(mid + 1, high)              #@split
    merge(low, mid, high)

merge_sort(0, SIZE - 1)`,
}
const py = (a: Algo) => `a = [{{ARR}}]
SIZE = len(a)

${PY[a]}
print(*a)                                  #@done`

const LIB: Partial<Record<Lang, string>> = {
  cpp: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int a[] = {{{ARR}}};

    sort(begin(a), end(a));

    for (int x : a) {                  //@done
        cout << x << " ";              //@done
    }
    return 0;
}`,
  java: `import java.util.Arrays;

class Main {
    public static void main(String[] args) {
        int[] a = {{{ARR}}};

        Arrays.sort(a);

        System.out.println(Arrays.toString(a));  //@done
    }
}`,
  python: `a = [{{ARR}}]

a.sort()

print(a)                                   #@done`,
}

export const isAlgo = (t: string): t is Algo => ALGOS.some((x) => x.id === t)
export function sortSource(a: Algo, style: 'scratch' | 'builtin', lang: Lang): string | null {
  if (style === 'builtin') return LIB[lang] ?? null
  return { c, cpp, java, python: py }[lang](a)
}

/* ------------------------------ STEPS ------------------------------ */

export type Tone = 'plain' | 'look' | 'gold' | 'done' | 'far'
export type Frame = {
  tags: string[]; say: string; note: string; kind: 'info' | 'good' | 'move'
  /** by block id: which place it stands on, how high it is held, and its look */
  slot: number[]; up: number[]; tone: Tone[]
  /** extra room before each place, used when merge sort cuts the list */
  room: number[]
  lens: number[]; marks: [string, number][]
  /** the array as the program sees it */
  array: (number | null)[]; cmp: number; mov: number
}

/** Runs the real algorithm and writes down every step. up: 1 = in the hand, 2 = in the second array. */
export function record(algo: Algo, nums: number[]): Frame[] {
  const n = nums.length, frames: Frame[] = []
  const at = nums.map((_, i) => i)          // at[slot] = block id
  const slot = nums.map((_, i) => i), up = nums.map(() => 0)
  const cuts = new Set<number>(), home = new Set<number>()
  const mem: (number | null)[] = [...nums]
  let cmp = 0, mov = 0, near: [number, number] = [0, n - 1], gold = new Set<number>()
  const v = (s: number) => nums[at[s]]
  const step = (tags: string, say: string, o: { note?: string; kind?: Frame['kind']; lens?: number[]; marks?: [string, number][] } = {}) => {
    const lens = o.lens ?? []
    let gap = 0
    const room = nums.map((_, s) => { if (cuts.has(s)) gap += 0.5; return gap })
    frames.push({
      tags: tags.split(' '), say, note: o.note ?? '', kind: o.kind ?? 'info', slot: [...slot], up: [...up], room, lens, marks: o.marks ?? [], array: [...mem], cmp, mov,
      tone: slot.map((s, id) => (gold.has(id) ? 'gold' : lens.includes(s) && up[id] < 2 ? 'look' : home.has(s) && up[id] < 2 ? 'done' : s < near[0] || s > near[1] ? 'far' : 'plain')),
    })
  }
  const swap = (i: number, j: number) => {
    if (i === j) return
    ;[at[i], at[j]] = [at[j], at[i]]; slot[at[i]] = i; slot[at[j]] = j; mem[i] = v(i); mem[j] = v(j); mov++
  }
  step('', 'Press Play, or go one step at a time.')

  if (algo === 'bubble') {
    for (let pass = 0; pass < n - 1; pass++) {
      step('pass', `Pass ${pass + 1}. Start again from the left.`, { note: `pass = ${pass}` })
      for (let j = 0; j < n - 1 - pass; j++) {
        cmp++
        const wrong = v(j) > v(j + 1)
        step('cmp', `Is ${v(j)} bigger than ${v(j + 1)}? ${wrong ? 'Yes, wrong order.' : 'No, leave them.'}`, { note: `${v(j)} > ${v(j + 1)} is ${wrong ? 'true' : 'false'}`, lens: [j, j + 1], marks: [['j', j]] })
        if (wrong) { swap(j, j + 1); step('swap', `Swap them. ${v(j + 1)} moves right.`, { kind: 'move', lens: [j, j + 1], marks: [['j', j]], note: `a[${j}] = ${v(j)}, a[${j + 1}] = ${v(j + 1)}` }) }
      }
      home.add(n - 1 - pass)
      step('home', `${v(n - 1 - pass)} was the biggest one left. It is home now.`, { kind: 'good', note: `a[${n - 1 - pass}] is final` })
    }
  }

  if (algo === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let min = i
      gold = new Set([at[min]])
      step('start', `Which number belongs at index ${i}? For now, ${v(min)} is the smallest I know.`, { note: `min = ${min}`, marks: [['i', i], ['min', min]] })
      for (let j = i + 1; j < n; j++) {
        cmp++
        const less = v(j) < v(min)
        step('cmp', `Is ${v(j)} smaller than ${v(min)}? ${less ? 'Yes!' : 'No.'}`, { note: `${v(j)} < ${v(min)} is ${less ? 'true' : 'false'}`, lens: [j], marks: [['j', j], ['min', min]] })
        if (less) { min = j; gold = new Set([at[min]]); step('min', `${v(min)} is the new smallest. Remember its place.`, { kind: 'move', note: `min = ${min}`, marks: [['i', i], ['min', min]] }) }
      }
      const same = min === i
      swap(i, min); gold = new Set(); home.add(i)
      step('swap', same ? `${v(i)} is already in the right place.` : `Swap: ${v(i)} goes to index ${i} and stays there.`, { kind: 'good', note: `a[${i}] = ${v(i)}` })
    }
  }

  if (algo === 'insertion') {
    home.add(0)
    step('', `One card alone is already sorted: ${v(0)}.`, { kind: 'good' })
    for (let i = 1; i < n; i++) {
      const id = at[i], key = nums[id]
      gold = new Set([id]); up[id] = 1
      step('key', `Pick up ${key}. Where does it fit among the sorted cards?`, { note: `key = ${key}, j = ${i - 1}`, marks: [['j', i - 1]] })
      let j = i - 1
      while (j >= 0) {
        cmp++
        const more = v(j) > key
        step('cmp', more ? `${v(j)} is bigger than ${key}, so it must move right.` : `${v(j)} is not bigger than ${key}. Stop here.`, { note: `${v(j)} > ${key} is ${more ? 'true' : 'false'}`, lens: [j], marks: [['j', j]] })
        if (!more) break
        const b = at[j]
        at[j + 1] = b; at[j] = id; slot[b] = j + 1; slot[id] = j; mem[j + 1] = nums[b]; mov++
        step('shift', `Slide ${nums[b]} one place to the right.`, { kind: 'move', note: `a[${j + 1}] = ${nums[b]}, j = ${j - 1}`, marks: [['j', j - 1]] })
        j--
      }
      if (j < 0) step('cmp', 'No cards left to compare: j is below 0.', { note: 'j >= 0 is false', marks: [] })
      up[id] = 0; gold = new Set(); mem[j + 1] = key; home.add(i)
      step('put', `Drop ${key} into the gap at index ${j + 1}.`, { kind: 'good', note: `a[${j + 1}] = ${key}` })
    }
  }

  if (algo === 'quick') {
    const go = (low: number, high: number, tag: string) => {
      near = [low, high]
      if (low >= high) {
        if (low === high) { home.add(low); step(`${tag} base`, `Only ${v(low)} is left here, so it is already home.`, { kind: 'good', note: `low = ${low}, high = ${high}` }) }
        return
      }
      if (tag) step(tag, `Now sort the ${tag} side: index ${low} to ${high}.`, { note: `low = ${low}, high = ${high}` })
      gold = new Set([at[high]])
      const pivot = v(high)
      let i = low
      step('pivot', `The last number, ${pivot}, is the pivot. i marks where the next smaller number goes.`, { note: `pivot = ${pivot}, i = ${i}`, marks: [['i', i], ['pivot', high]] })
      for (let j = low; j < high; j++) {
        cmp++
        const less = v(j) < pivot
        step('cmp', `Is ${v(j)} smaller than the pivot ${pivot}? ${less ? 'Yes, send it left.' : 'No, it can stay on the right.'}`, { note: `${v(j)} < ${pivot} is ${less ? 'true' : 'false'}`, lens: [j], marks: [['i', i], ['j', j]] })
        if (less) {
          const same = i === j
          swap(i, j)
          step('swap', same ? `${v(i)} is already on the left side. i moves on.` : `Swap ${v(i)} and ${v(j)}, then i moves on.`, { kind: 'move', note: `i = ${i + 1}`, lens: same ? [i] : [i, j], marks: [['i', i + 1]] })
          i++
        }
      }
      swap(i, high); gold = new Set(); home.add(i)
      step('place', `Put the pivot between the two sides. ${pivot} is home at index ${i}.`, { kind: 'good', note: `return ${i}`, marks: [['p', i]] })
      go(low, i - 1, 'left'); go(i + 1, high, 'right')
      near = [low, high]
    }
    go(0, n - 1, '')
    near = [0, n - 1]
  }

  if (algo === 'merge') {
    const go = (low: number, high: number) => {
      if (low >= high) return
      const mid = Math.floor((low + high) / 2)
      near = [low, high]; cuts.add(mid + 1)
      const list = (x: number, y: number) => Array.from({ length: y - x + 1 }, (_, q) => v(x + q)).join(', ')
      step('split', `Cut: ${list(low, mid)} on the left, ${list(mid + 1, high)} on the right.`, { kind: 'move', note: `mid = ${mid}`, marks: [['mid', mid]] })
      go(low, mid); go(mid + 1, high)
      near = [low, high]
      let i = low, j = mid + 1, k = low
      const order = at.slice()
      const val = (s: number) => nums[order[s]]
      step('begin', `Join ${list(low, mid)} with ${list(mid + 1, high)}. Both parts are sorted already.`, { note: `i = ${i}, j = ${j}, k = ${k}`, marks: [['i', i], ['j', j]] })
      const out: number[] = []
      const take = (s: number, tag: string, say: string) => {
        const id = order[s]
        out.push(id); slot[id] = k; up[id] = 2; mov++
        k++
        if (s <= mid) i++; else j++
        const m: [string, number][] = []
        if (i <= mid) m.push(['i', i]); if (j <= high) m.push(['j', j])
        step(tag, say, { kind: 'move', note: `temp[${k - 1}] = ${nums[id]}`, marks: m })
      }
      while (i <= mid && j <= high) {
        cmp++
        const left = val(i) <= val(j)
        step('cmp', `Which front number is smaller, ${val(i)} or ${val(j)}?`, { note: `${val(i)} <= ${val(j)} is ${left ? 'true' : 'false'}`, lens: [i, j], marks: [['i', i], ['j', j]] })
        take(left ? i : j, left ? 'takeL' : 'takeR', `${left ? val(i) : val(j)} is smaller, so it goes up into temp.`)
      }
      while (i <= mid) take(i, 'restL', `The right part is empty. ${val(i)} just follows.`)
      while (j <= high) take(j, 'restR', `The left part is empty. ${val(j)} just follows.`)
      out.forEach((id, q) => { at[low + q] = id; slot[id] = low + q; up[id] = 0; mem[low + q] = nums[id] })
      cuts.delete(mid + 1)
      if (low === 0 && high === n - 1) for (let s = 0; s < n; s++) home.add(s)
      step('back', `Copy temp back. ${list(low, high)} is one sorted part now.`, { kind: 'good', note: `a[${low}] to a[${high}]` })
    }
    go(0, n - 1)
  }

  for (let s = 0; s < n; s++) home.add(s)
  near = [0, n - 1]; gold = new Set()
  step('done', `Sorted, with ${cmp} comparisons and ${mov} ${algo === 'insertion' || algo === 'merge' ? 'moves' : 'swaps'}.`, { kind: 'good' })
  return frames
}
