// Array, linked list, Tower of Hanoi and searching: the code people read, and a
// recording of every step. Code and steps share tags, so the lit line is the one
// that is really running. "Build it" never uses pointers. The linked list also has a
// pointer version for C and C++, because exams ask for it.

import type { Lang, Style } from './snippets'
import { HUFFMAN, QUEENS } from './extra'

export type Basic = 'array' | 'list' | 'hanoi' | 'linear' | 'binary' | 'queens' | 'huffman'
export const BASICS: { id: Basic; label: string }[] = [
  { id: 'array', label: 'Array' }, { id: 'list', label: 'Linked list' }, { id: 'hanoi', label: 'Tower of Hanoi' },
  { id: 'linear', label: 'Linear search' }, { id: 'binary', label: 'Binary search' }, { id: 'queens', label: 'N-Queens' }, { id: 'huffman', label: 'Huffman tree' },
]
export const isBasic = (t: string): t is Basic => BASICS.some((b) => b.id === t)
export const ARRAY_NUMS = [10, 20, 30, 40, 50]
export const SORTED_NUMS = [4, 11, 18, 25, 33, 47, 52, 68, 74, 90]

type Kind = 'info' | 'good' | 'move' | 'bad'
export type Step = { tags: string[]; say: string; bn?: string; note: string; kind: Kind }
export type Tone = 'plain' | 'look' | 'gold' | 'done' | 'far' | 'bad'

/* ================================ CODE ================================ */

type Say = (text: string, value?: string) => string // one print line in each language
const indent = (s: string, n = 1) => s.split('\n').map((l) => (l ? '    '.repeat(n) + l : l)).join('\n')
const statics = (s: string) => s.replace(/^(void|int) (?=\w+\()/gm, 'static $1 ')

const PRINT: Record<'c' | 'cpp' | 'java', Say> = {
  c: (t, v) => (v ? `printf("${t}%d\\n", ${v});` : `printf("${t}\\n");`),
  cpp: (t, v) => (v ? `cout << "${t}" << ${v} << endl;` : `cout << "${t}" << endl;`),
  java: (t, v) => (v ? `System.out.println("${t}" + ${v});` : `System.out.println("${t}");`),
}
const SHOW = { c: 'printf("%d ", $);', cpp: 'cout << $ << " ";', java: 'System.out.print($ + " ");' }
const LINE = { c: 'printf("\\n");', cpp: 'cout << endl;', java: 'System.out.println();' }
const HEAD = { c: '#include <stdio.h>\n', cpp: '#include <iostream>\nusing namespace std;\n' }

/* ---- array ---- */
const arrayCore = (l: 'c' | 'cpp' | 'java') => `void insertAt(int index, int value) {
    if (n == SIZE) {                   //@full
        ${PRINT[l]('The array is full')}  //@full
        return;                        //@full
    }
    for (int i = n; i > index; i--) {
        a[i] = a[i - 1];               //@shiftR
    }
    a[index] = value;                  //@put
    n++;                               //@grow
}

void deleteAt(int index) {
    for (int i = index; i < n - 1; i++) {
        a[i] = a[i + 1];               //@shiftL
    }
    n--;                               //@shrink
}

int search(int value) {
    for (int i = 0; i < n; i++) {
        if (a[i] == value) {           //@look
            return i;                  //@found
        }
    }
    return -1;                         //@missing
}

void reverse() {
    int left = 0;                      //@ends
    int right = n - 1;                 //@ends
    while (left < right) {
        int temp = a[left];            //@swap
        a[left] = a[right];            //@swap
        a[right] = temp;               //@swap
        left++;                        //@inward
        right--;                       //@inward
    }
}

void show() {
    for (int i = 0; i < n; i++) {
        ${SHOW[l].replace('$', 'a[i]')}
    }
    ${LINE[l]}
}`
const arrayMain = (l: 'c' | 'cpp' | 'java') => `insertAt(2, 99);
show();
deleteAt(0);
show();
${PRINT[l]('99 is at index ', 'search(99)')}
reverse();
show();`
const ARRAY: Record<Lang, string> = {
  c: `${HEAD.c}
#define SIZE {{SIZE}}

int a[SIZE] = {{{ARR}}};
int n = {{N}};                 // how many places are used

${arrayCore('c')}

int main() {
${indent(arrayMain('c'))}
    return 0;
}`,
  cpp: `${HEAD.cpp}
const int SIZE = {{SIZE}};

int a[SIZE] = {{{ARR}}};
int n = {{N}};                 // how many places are used

${arrayCore('cpp')}

int main() {
${indent(arrayMain('cpp'))}
    return 0;
}`,
  java: `import java.util.Arrays;

class Main {
    static final int SIZE = {{SIZE}};
    static int[] a = Arrays.copyOf(new int[]{{{ARR}}}, SIZE);
    static int n = {{N}};      // how many places are used

${indent(statics(arrayCore('java')))}

    public static void main(String[] args) {
${indent(arrayMain('java'), 2)}
    }
}`,
  python: `SIZE = {{SIZE}}
a = [{{ARR}}]
n = len(a)                             # how many places are used
a = a + [0] * (SIZE - n)               # empty places

def insert_at(index, value):
    global n
    if n == SIZE:                      #@full
        print("The array is full")     #@full
        return                         #@full
    for i in range(n, index, -1):
        a[i] = a[i - 1]                #@shiftR
    a[index] = value                   #@put
    n = n + 1                          #@grow

def delete_at(index):
    global n
    for i in range(index, n - 1):
        a[i] = a[i + 1]                #@shiftL
    n = n - 1                          #@shrink

def search(value):
    for i in range(n):
        if a[i] == value:              #@look
            return i                   #@found
    return -1                          #@missing

def reverse():
    left = 0                           #@ends
    right = n - 1                      #@ends
    while left < right:
        a[left], a[right] = a[right], a[left]  #@swap
        left = left + 1                #@inward
        right = right - 1              #@inward

def show():
    print(*a[:n])

insert_at(2, 99)
show()
delete_at(0)
show()
print("99 is at index", search(99))
reverse()
show()`,
}
const ARRAY_LIB: Partial<Record<Lang, string>> = {
  cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> a = {{{ARR}}};

    a.insert(a.begin() + 2, 99);       //@put //@shiftR //@grow
    a.erase(a.begin() + 0);            //@shiftL //@shrink
    reverse(a.begin(), a.end());       //@swap //@ends //@inward

    for (int x : a) {
        cout << x << " ";
    }
    return 0;
}`,
  java: `import java.util.*;

class Main {
    public static void main(String[] args) {
        ArrayList<Integer> a = new ArrayList<>(List.of({{ARR}}));

        a.add(2, 99);                  //@put //@shiftR //@grow
        a.remove(0);                   //@shiftL //@shrink
        System.out.println(a.indexOf(99));  //@look //@found //@missing
        Collections.reverse(a);        //@swap //@ends //@inward

        System.out.println(a);
    }
}`,
  python: `a = [{{ARR}}]

a.insert(2, 99)                        #@put #@shiftR #@grow
a.pop(0)                               #@shiftL #@shrink
print(a.index(99))                     #@look #@found #@missing
a.reverse()                            #@swap #@ends #@inward

print(a)`,
}

/* ---- linked list ----
   The same functions are written three times with a tiny dictionary:
   links as indexes (no pointers), real pointers, and Java objects. */
type Words = { T: string; NONE: string; data: (x: string) => string; next: (x: string) => string; free: (x: string) => string }
const listCore = (w: Words) => {
  const { T, NONE, data, next } = w
  return `void insertFirst(int value) {
    ${T}fresh = newNode(value);
    ${next('fresh')} = head;         //@firstLink
    head = fresh;                    //@firstHead
}

void insertLast(int value) {
    ${T}fresh = newNode(value);
    if (head == ${NONE}) {                //@lastEmpty
        head = fresh;                //@lastEmpty
        return;                      //@lastEmpty
    }
    ${T}cur = head;                   //@lastStart
    while (${next('cur')} != ${NONE}) {
        cur = ${next('cur')};        //@lastWalk
    }
    ${next('cur')} = fresh;          //@lastLink
}

void removeValue(int value) {
    if (head == ${NONE}) return;          //@goneEmpty
    if (${data('head')} == value) {   //@goneHead
        head = ${next('head')};      //@goneMove
        return;                      //@goneMove
    }
    ${T}cur = head;                   //@goneStart
    while (${next('cur')} != ${NONE}) {
        ${T}after = ${next('cur')};
        if (${data('after')} == value) {      //@goneLook
            ${next('cur')} = ${next('after')};  //@goneSkip${w.free('after')}
            return;
        }
        cur = after;                 //@goneWalk
    }
}

int search(int value) {
    ${T}cur = head;                   //@findStart
    int place = 0;                   //@findStart
    while (cur != ${NONE}) {
        if (${data('cur')} == value) {  //@findLook
            return place;            //@findYes
        }
        cur = ${next('cur')};        //@findWalk
        place++;                     //@findWalk
    }
    return -1;                       //@findNo
}

void reverse() {
    ${T}prev = ${NONE};                    //@backStart
    ${T}cur = head;                   //@backStart
    while (cur != ${NONE}) {
        ${T}after = ${next('cur')};   //@backKeep
        ${next('cur')} = prev;       //@backFlip
        prev = cur;                  //@backStep
        cur = after;                 //@backStep
    }
    head = prev;                     //@backHead
}`
}
const listShow = (l: 'c' | 'cpp' | 'java', w: Words) => `void show() {
    ${w.T}cur = head;
    while (cur != ${w.NONE}) {
        ${SHOW[l].replace('$', w.data('cur'))}
        cur = ${w.next('cur')};
    }
    ${LINE[l]}
}`
const listMain = (l: 'c' | 'cpp' | 'java') => `insertLast(10);
insertLast(20);
insertLast(30);
insertFirst(5);
show();
removeValue(20);
show();
${PRINT[l]('30 is at place ', 'search(30)')}
reverse();
show();`
const INDEXES: Words = { T: 'int ', NONE: '-1', data: (x) => `node[${x}].data`, next: (x) => `node[${x}].next`, free: () => '' }
const POINTERS = (l: 'c' | 'cpp'): Words => ({ T: 'Node *', NONE: 'NULL', data: (x) => `${x}->data`, next: (x) => `${x}->next`, free: (x) => `\n            ${l === 'c' ? 'free(' + x + ')' : 'delete ' + x};             //@goneSkip` })
const OBJECTS: Words = { T: 'Node ', NONE: 'null', data: (x) => `${x}.data`, next: (x) => `${x}.next`, free: () => '' }

const listIndex = (l: 'c' | 'cpp') => `${HEAD[l]}
${l === 'c' ? '#define SIZE 50' : 'const int SIZE = 50;'}

struct Node {
    int data;
    int next;                        // index of the next node, -1 = end
};
struct Node node[SIZE];
int used = 0;
int head = -1;                       // -1 means the list is empty

int newNode(int value) {
    node[used].data = value;         //@make
    node[used].next = -1;            //@make
    used++;                          //@make
    return used - 1;                 //@make
}

${listCore(INDEXES)}

${listShow(l, INDEXES)}

int main() {
${indent(listMain(l))}
    return 0;
}`
const listPointer = (l: 'c' | 'cpp') => `${HEAD[l]}${l === 'c' ? '#include <stdlib.h>\n' : ''}
${l === 'c' ? `typedef struct Node {
    int data;
    struct Node *next;               // address of the next node
} Node;` : `struct Node {
    int data;
    Node *next;                      // address of the next node
};`}

Node *head = NULL;                   // NULL means the list is empty

Node *newNode(int value) {
    Node *fresh = ${l === 'c' ? 'malloc(sizeof(Node));  //@make' : 'new Node;          //@make'}
    fresh->data = value;             //@make
    fresh->next = NULL;              //@make
    return fresh;                    //@make
}

${listCore(POINTERS(l))}

${listShow(l, POINTERS(l))}

int main() {
${indent(listMain(l))}
    return 0;
}`
const LIST: Record<Lang, string> = {
  c: listIndex('c'),
  cpp: listIndex('cpp'),
  java: `class Node {
    int data;
    Node next;                       // the next node, null = end

    Node(int value) {
        data = value;                //@make
        next = null;                 //@make
    }
}

class Main {
    static Node head = null;         // null means the list is empty

    static Node newNode(int value) {
        return new Node(value);      //@make
    }

${indent(statics(listCore(OBJECTS)))}

${indent(statics(listShow('java', OBJECTS)))}

    public static void main(String[] args) {
${indent(listMain('java'), 2)}
    }
}`,
  python: `class Node:
    def __init__(self, value):
        self.data = value              #@make
        self.next = None               #@make

head = None                            # None means the list is empty

def insert_first(value):
    global head
    fresh = Node(value)
    fresh.next = head                  #@firstLink
    head = fresh                       #@firstHead

def insert_last(value):
    global head
    fresh = Node(value)
    if head is None:                   #@lastEmpty
        head = fresh                   #@lastEmpty
        return                         #@lastEmpty
    cur = head                         #@lastStart
    while cur.next is not None:
        cur = cur.next                 #@lastWalk
    cur.next = fresh                   #@lastLink

def remove_value(value):
    global head
    if head is None:                   #@goneEmpty
        return                         #@goneEmpty
    if head.data == value:             #@goneHead
        head = head.next               #@goneMove
        return                         #@goneMove
    cur = head                         #@goneStart
    while cur.next is not None:
        if cur.next.data == value:     #@goneLook
            cur.next = cur.next.next   #@goneSkip
            return                     #@goneSkip
        cur = cur.next                 #@goneWalk

def search(value):
    cur = head                         #@findStart
    place = 0                          #@findStart
    while cur is not None:
        if cur.data == value:          #@findLook
            return place               #@findYes
        cur = cur.next                 #@findWalk
        place = place + 1              #@findWalk
    return -1                          #@findNo

def reverse():
    global head
    prev = None                        #@backStart
    cur = head                         #@backStart
    while cur is not None:
        after = cur.next               #@backKeep
        cur.next = prev                #@backFlip
        prev = cur                     #@backStep
        cur = after                    #@backStep
    head = prev                        #@backHead

def show():
    cur = head
    while cur is not None:
        print(cur.data, end=" ")
        cur = cur.next
    print()

insert_last(10)
insert_last(20)
insert_last(30)
insert_first(5)
show()
remove_value(20)
show()
print("30 is at place", search(30))
reverse()
show()`,
}
const LIST_LIB: Record<Lang, string> = {
  c: listPointer('c'),
  cpp: listPointer('cpp'),
  java: `import java.util.LinkedList;

class Main {
    public static void main(String[] args) {
        LinkedList<Integer> list = new LinkedList<>();

        list.addLast(10);              //@make //@lastEmpty //@lastStart //@lastWalk //@lastLink
        list.addLast(20);
        list.addFirst(5);              //@firstLink //@firstHead
        System.out.println(list);

        list.remove(Integer.valueOf(20));  //@goneEmpty //@goneHead //@goneMove //@goneStart //@goneLook //@goneWalk //@goneSkip
        System.out.println(list.indexOf(10));  //@findStart //@findLook //@findWalk //@findYes //@findNo
        System.out.println(list);
    }
}`,
  python: `from collections import deque

items = deque()

items.append(10)                       #@make #@lastEmpty #@lastStart #@lastWalk #@lastLink
items.append(20)
items.appendleft(5)                    #@firstLink #@firstHead
print(items)

items.remove(20)                       #@goneEmpty #@goneHead #@goneMove #@goneStart #@goneLook #@goneWalk #@goneSkip
print(items.index(10))                 #@findStart #@findLook #@findWalk #@findYes #@findNo
items.reverse()                        #@backStart #@backKeep #@backFlip #@backStep #@backHead
print(items)`,
}

/* ---- Tower of Hanoi ---- */
const hanoiCore = (move: (d: string) => string) => `void hanoi(int n, char from, char helper, char to) {
    if (n == 1) {                            //@call
        ${move('1')}  //@one
        return;                              //@one
    }
    hanoi(n - 1, from, to, helper);          //@away
    ${move('n')}      //@big
    hanoi(n - 1, helper, from, to);          //@home
}`
const HANOI: Record<Lang, string> = {
  c: `${HEAD.c}
${hanoiCore((d) => `printf("Disk %d: %c to %c\\n", ${d}, from, to);`)}

int main() {
    hanoi({{SIZE}}, 'A', 'B', 'C');
    return 0;                                //@end
}`,
  cpp: `${HEAD.cpp}
${hanoiCore((d) => `cout << "Disk " << ${d} << ": " << from << " to " << to << endl;`)}

int main() {
    hanoi({{SIZE}}, 'A', 'B', 'C');
    return 0;                                //@end
}`,
  java: `class Main {
${indent(statics(hanoiCore((d) => `System.out.println("Disk " + ${d} + ": " + from + " to " + to);`)))}

    public static void main(String[] args) {
        hanoi({{SIZE}}, 'A', 'B', 'C');      //@end
    }
}`,
  python: `def hanoi(n, start, helper, goal):
    if n == 1:                               #@call
        print(f"Disk 1: {start} to {goal}")  #@one
        return                               #@one
    hanoi(n - 1, start, goal, helper)        #@away
    print(f"Disk {n}: {start} to {goal}")    #@big
    hanoi(n - 1, helper, start, goal)        #@home

hanoi({{SIZE}}, "A", "B", "C")               #@end`,
}

/* ---- searching ---- */
const LINEAR_CORE = `int linearSearch(int target) {
    for (int i = 0; i < SIZE; i++) {
        if (a[i] == target) {          //@look
            return i;                  //@found
        }
    }
    return -1;                         //@missing
}`
const BINARY_CORE = `int binarySearch(int target) {
    int low = 0;                       //@begin
    int high = SIZE - 1;               //@begin
    while (low <= high) {
        int mid = (low + high) / 2;    //@mid
        if (a[mid] == target) {        //@look
            return mid;                //@found
        }
        if (a[mid] < target) {
            low = mid + 1;             //@right
        } else {
            high = mid - 1;            //@left
        }
    }
    return -1;                         //@missing
}`
const finder = (core: string, name: string): Record<'c' | 'cpp' | 'java', string> => ({
  c: `${HEAD.c}
#define SIZE {{N}}

int a[SIZE] = {{{ARR}}};

${core}

int main() {
    ${PRINT.c('Index: ', `${name}({{SIZE}})`)}
    return 0;
}`,
  cpp: `${HEAD.cpp}
const int SIZE = {{N}};

int a[SIZE] = {{{ARR}}};

${core}

int main() {
    ${PRINT.cpp('Index: ', `${name}({{SIZE}})`)}
    return 0;
}`,
  java: `class Main {
    static int[] a = {{{ARR}}};
    static final int SIZE = a.length;

${indent(statics(core))}

    public static void main(String[] args) {
        ${PRINT.java('Index: ', `${name}({{SIZE}})`)}
    }
}`,
})
const LINEAR: Record<Lang, string> = {
  ...finder(LINEAR_CORE, 'linearSearch'),
  python: `a = [{{ARR}}]

def linear_search(target):
    for i in range(len(a)):
        if a[i] == target:             #@look
            return i                   #@found
    return -1                          #@missing

print("Index:", linear_search({{SIZE}}))`,
}
const BINARY: Record<Lang, string> = {
  ...finder(BINARY_CORE, 'binarySearch'),
  python: `a = [{{ARR}}]

def binary_search(target):
    low = 0                            #@begin
    high = len(a) - 1                  #@begin
    while low <= high:
        mid = (low + high) // 2        #@mid
        if a[mid] == target:           #@look
            return mid                 #@found
        if a[mid] < target:
            low = mid + 1              #@right
        else:
            high = mid - 1             #@left
    return -1                          #@missing

print("Index:", binary_search({{SIZE}}))`,
}

export function basicSource(t: Basic, style: Style, lang: Lang): string | null {
  if (t === 'array') return style === 'scratch' ? ARRAY[lang] : ARRAY_LIB[lang] ?? null
  if (t === 'list') return style === 'scratch' ? LIST[lang] : LIST_LIB[lang]
  return { hanoi: HANOI, linear: LINEAR, binary: BINARY, queens: QUEENS, huffman: HUFFMAN }[t][lang]
}
/** what the second code button says; null = this topic has only one version */
export const secondStyle = (t: Basic, lang: Lang): string | null =>
  t === 'array' ? 'Ready-made' : t === 'list' ? (lang === 'c' || lang === 'cpp' ? 'With pointers' : 'Ready-made') : null

/* ================================ STEPS: ARRAY AND SEARCH ================================ */

export type Item = { id: number; value: number }
export type RowFrame = Step & {
  cells: (Item | null)[]
  /** a block in the air, above a place */
  held: (Item & { over: number }) | null
  tone: Record<number, Tone>
  lens: number[]; marks: [string, number][]
  /** what is really in memory, old copies included */
  mem: (number | null)[]; n: number; count: number
}

let nextId = 1
export const items = (nums: number[]): Item[] => nums.map((value) => ({ id: nextId++, value }))

export class RowTape {
  frames: RowFrame[] = []
  cells: (Item | null)[]
  mem: (number | null)[]
  n: number
  held: RowFrame['held'] = null
  tone: Record<number, Tone> = {}
  count = 0
  constructor(from: { cells: (Item | null)[]; mem: (number | null)[]; n: number }) { this.cells = [...from.cells]; this.mem = [...from.mem]; this.n = from.n }
  step(tags: string, say: string, o: { note?: string; kind?: Kind; lens?: number[]; marks?: [string, number][] } = {}) {
    this.frames.push({
      tags: tags.split(' '), say, note: o.note ?? '', kind: o.kind ?? 'info', cells: [...this.cells], held: this.held && { ...this.held }, tone: { ...this.tone },
      lens: o.lens ?? [], marks: o.marks ?? [], mem: [...this.mem], n: this.n, count: this.count,
    })
    return this
  }
}
export const freshRow = (nums: number[], size: number): RowFrame => {
  const it = items(nums), pad = Array(Math.max(0, size - nums.length)).fill(null)
  return new RowTape({ cells: [...it, ...pad], mem: [...nums, ...pad], n: nums.length }).step('', 'Choose what to do with the array.').frames[0]
}

export type ArrayOp = 'insert' | 'delete' | 'search' | 'reverse'
export function arrayOp(op: ArrayOp, from: RowFrame, value: number, index: number): RowFrame[] {
  const t = new RowTape(from), size = t.cells.length
  if (op === 'insert') {
    const it = items([value])[0]
    t.held = { ...it, over: Math.min(index, size - 1) }; t.tone[it.id] = 'gold'
    if (t.n === size) {
      t.tone[it.id] = 'bad'
      t.step('full', `No room. All ${size} places are taken, and an array can't grow.`, { kind: 'bad', note: `n = ${t.n}` })
      t.held = null
      return t.step('full', `${value} was not added.`, { kind: 'bad' }).frames
    }
    t.step('', `${value} wants index ${index}. First, everyone from there must move right.`, { marks: [['index', index]] })
    for (let i = t.n; i > index; i--) {
      const b = t.cells[i - 1]!
      t.cells[i] = b; t.cells[i - 1] = null; t.mem[i] = b.value; t.count++
      t.step('shiftR', `${b.value} moves from index ${i - 1} to ${i}.`, { kind: 'move', note: `a[${i}] = ${b.value}`, marks: [['i', i], ['index', index]] })
    }
    t.held = null; t.cells[index] = it; t.mem[index] = value; t.tone = { [it.id]: 'done' }
    t.step('put', `Now there is a gap. ${value} goes in.`, { kind: 'move', note: `a[${index}] = ${value}` })
    t.n++
    const s = t.count
    t.step('grow', s ? `Done. It took ${s} ${s === 1 ? 'move' : 'moves'}. Adding at the start is slowest.` : 'Done, with no moves at all. Adding at the end is the fastest.', { kind: 'good', note: `n = ${t.n}` })
  }
  if (op === 'delete') {
    const b = t.cells[index]!
    t.tone[b.id] = 'bad'
    t.step('', `Remove ${b.value} from index ${index}. That will leave a hole.`, { marks: [['index', index]], lens: [index] })
    t.cells[index] = null; t.tone = {}
    for (let i = index; i < t.n - 1; i++) {
      const c = t.cells[i + 1]!
      t.cells[i] = c; t.cells[i + 1] = null; t.mem[i] = c.value; t.count++
      t.step('shiftL', `${c.value} moves left, from index ${i + 1} to ${i}.`, { kind: 'move', note: `a[${i}] = ${c.value}`, marks: [['i', i]] })
    }
    t.n--
    t.step('shrink', t.mem[t.n] === null ? 'Done.' : `Done. The old ${t.mem[t.n]} is still in memory at index ${t.n}, but n says to ignore it.`, { kind: 'good', note: `n = ${t.n}` })
  }
  if (op === 'search') {
    for (let i = 0; i < t.n; i++) {
      const b = t.cells[i]!, hit = b.value === value
      t.count++
      t.step('look', `Is ${b.value} equal to ${value}? ${hit ? 'Yes!' : 'No.'}`, { note: `${b.value} == ${value} is ${hit ? 'true' : 'false'}`, lens: [i], marks: [['i', i]] })
      if (hit) { t.tone[b.id] = 'done'; return t.step('found', `Found ${value} at index ${i} after ${t.count} ${t.count === 1 ? 'look' : 'looks'}.`, { kind: 'good', note: `return ${i}` }).frames }
      t.tone[b.id] = 'far'
    }
    t.tone = {}
    t.step('missing', `${value} is not here. We had to look at every number to be sure.`, { kind: 'bad', note: 'return -1' })
  }
  if (op === 'reverse') {
    let l = 0, r = t.n - 1
    t.step('ends', 'Stand at both ends.', { note: `left = ${l}, right = ${r}`, marks: [['left', l], ['right', r]] })
    while (l < r) {
      const a = t.cells[l]!, b = t.cells[r]!
      t.cells[l] = b; t.cells[r] = a; t.mem[l] = b.value; t.mem[r] = a.value; t.count++
      t.tone[a.id] = t.tone[b.id] = 'done'
      t.step('swap', `Swap ${a.value} and ${b.value}.`, { kind: 'move', note: `a[${l}] = ${b.value}, a[${r}] = ${a.value}`, lens: [l, r], marks: [['left', l], ['right', r]] })
      l++; r--
      t.step('inward', l < r ? 'Both step inward.' : 'They have met, so stop.', { note: `left = ${l}, right = ${r}`, marks: l === r ? [['left', l]] : r >= 0 && l < t.n ? [['left', l], ['right', r]] : [] })
    }
    t.tone = {}
    t.step('', `Reversed with ${t.count} ${t.count === 1 ? 'swap' : 'swaps'}.`, { kind: 'good' })
  }
  return t.frames
}

export function searchSteps(kind: 'linear' | 'binary', nums: number[], target: number, row: Item[]): RowFrame[] {
  const t = new RowTape({ cells: row, mem: nums, n: nums.length })
  const far = (a: number, b: number) => { for (let i = a; i <= b; i++) t.tone[row[i].id] = 'far' }
  if (kind === 'linear') {
    t.step('', `Look for ${target}, one by one from the left.`)
    for (let i = 0; i < nums.length; i++) {
      const hit = nums[i] === target
      t.count++
      t.step('look', `Look ${t.count}: is ${nums[i]} equal to ${target}? ${hit ? 'Yes!' : 'No.'}`, { note: `${nums[i]} == ${target} is ${hit ? 'true' : 'false'}`, lens: [i], marks: [['i', i]] })
      if (hit) { t.tone[row[i].id] = 'done'; return t.step('found', `Found at index ${i} after ${t.count} ${t.count === 1 ? 'look' : 'looks'}.`, { kind: 'good', note: `return ${i}` }).frames }
      far(i, i)
    }
    return t.step('missing', `Not here. That took ${t.count} looks.`, { kind: 'bad', note: 'return -1' }).frames
  }
  let low = 0, high = nums.length - 1
  const ends = (): [string, number][] => [['low', low], ['high', high]]
  t.step('begin', `The numbers are sorted, so ${target} must be somewhere between low and high.`, { note: `low = 0, high = ${high}`, marks: ends() })
  while (low <= high) {
    const mid = Math.floor((low + high) / 2), id = row[mid].id
    t.tone[id] = 'gold'
    t.step('mid', `Jump to the middle: index ${mid}.`, { note: `mid = (${low} + ${high}) / 2 = ${mid}`, marks: [...ends(), ['mid', mid]] })
    t.count++
    const hit = nums[mid] === target
    t.step('look', `Look ${t.count}: is ${nums[mid]} equal to ${target}? ${hit ? 'Yes!' : `No, it is too ${nums[mid] < target ? 'small' : 'big'}.`}`, { note: `a[${mid}] = ${nums[mid]}`, lens: [mid], marks: [...ends(), ['mid', mid]] })
    if (hit) { t.tone[id] = 'done'; return t.step('found', `Found at index ${mid} after only ${t.count} ${t.count === 1 ? 'look' : 'looks'}.`, { kind: 'good', note: `return ${mid}` }).frames }
    if (nums[mid] < target) { far(low, mid); low = mid + 1; t.step('right', `Throw away ${nums[mid]} and everything left of it.`, { kind: 'move', note: `low = ${low}`, marks: low <= high ? ends() : [] }) }
    else { far(mid, high); high = mid - 1; t.step('left', `Throw away ${nums[mid]} and everything right of it.`, { kind: 'move', note: `high = ${high}`, marks: low <= high ? ends() : [] }) }
  }
  return t.step('missing', `low has passed high, so ${target} is not here. It took ${t.count} looks to be sure.`, { kind: 'bad', note: 'return -1' }).frames
}

/* ================================ STEPS: LINKED LIST ================================ */

export type ListFrame = Step & {
  nodes: Item[]                      // every node that exists, by the order it was made
  order: number[]                    // where the nodes stand, left to right
  next: Record<number, number | null>
  head: number | null
  /** a new node that waits in the air, and the gap it waits above */
  air: { id: number; at: number } | null
  tone: Record<number, Tone>; marks: [string, number | null][]; count: number
}
export type ListOp = 'first' | 'last' | 'remove' | 'search' | 'reverse'

export const freshList = (nums: number[]): ListFrame => {
  const nodes = items(nums), next: ListFrame['next'] = {}
  nodes.forEach((x, i) => { next[x.id] = nodes[i + 1]?.id ?? null })
  return { tags: [''], say: 'Follow the light from head to the end.', note: '', kind: 'info', nodes, order: nodes.map((x) => x.id), next, head: nodes[0]?.id ?? null, air: null, tone: {}, marks: [], count: 0 }
}
export function listOp(op: ListOp, from: ListFrame, value: number): ListFrame[] {
  const f: ListFrame[] = []
  let nodes = [...from.nodes], order = [...from.order], head = from.head, air: ListFrame['air'] = null, tone: Record<number, Tone> = {}, count = 0
  const next = { ...from.next }
  const val = (id: number) => nodes.find((x) => x.id === id)!.value
  const step = (tags: string, say: string, o: { note?: string; kind?: Kind; marks?: [string, number | null][] } = {}) =>
    f.push({ tags: tags.split(' '), say, note: o.note ?? '', kind: o.kind ?? 'info', nodes: [...nodes], order: [...order], next: { ...next }, head, air: air && { ...air }, tone: { ...tone }, marks: o.marks ?? [], count })
  const make = (at: number) => {
    const x = items([value])[0]
    nodes = [...nodes, x]; next[x.id] = null; air = { id: x.id, at }; tone = { [x.id]: 'gold' }
    step('make', `Make a new node with ${value} inside. Nothing points to it yet.`, { note: `data = ${value}`, marks: [['fresh', x.id]] })
    return x.id
  }

  if (op === 'first') {
    const id = make(0)
    next[id] = head
    step('firstLink', head === null ? 'The list is empty, so the new node is also the end.' : `Link the new node to the old first node, ${val(head)}.`, { kind: 'move', note: head === null ? 'next = end' : `next = ${val(head)}`, marks: [['fresh', id]] })
    head = id; order = [id, ...order]; air = null; tone = { [id]: 'done' }
    step('firstHead', `Move head to ${value}. Nobody had to shift. That is why linked lists are good at this.`, { kind: 'good', note: `head = ${value}` })
  }
  if (op === 'last') {
    const id = make(order.length)
    if (head === null) {
      head = id; order = [id]; air = null; tone = { [id]: 'done' }
      step('lastEmpty', `The list was empty, so ${value} is the head.`, { kind: 'good', note: `head = ${value}` })
      return f
    }
    let cur = head
    tone[cur] = 'look'
    step('lastStart', 'We only know head, so the walk to the end starts there.', { note: `cur = ${val(cur)}`, marks: [['cur', cur]] })
    while (next[cur] !== null) {
      delete tone[cur]; cur = next[cur]!; tone[cur] = 'look'; count++
      step('lastWalk', `Follow the link to ${val(cur)}.`, { note: `cur = ${val(cur)}`, marks: [['cur', cur]] })
    }
    next[cur] = id; order = [...order, id]; air = null; tone = { [id]: 'done' }
    step('lastLink', `${val(cur)} was the last one. Link it to ${value}.`, { kind: 'good', note: `next = ${value}`, marks: [['cur', cur]] })
  }
  if (op === 'remove') {
    if (head === null) { step('goneEmpty', 'The list is empty. There is nothing to remove.', { kind: 'bad', note: 'head = end' }); return f }
    const h = head
    tone[h] = 'look'
    step('goneHead', `Is the first node ${value}? ${val(h) === value ? 'Yes.' : `No, it is ${val(h)}.`}`, { note: `${val(h)} == ${value} is ${val(h) === value}`, marks: [['head', h]] })
    if (val(h) === value) {
      head = next[h]; tone = { [h]: 'bad' }
      step('goneMove', head === null ? 'head now points to nothing. The list is empty.' : `Move head to ${val(head)}. Nothing points to ${value} any more.`, { kind: 'move', note: `head = ${head === null ? 'end' : val(head)}` })
      nodes = nodes.filter((x) => x.id !== h); order = order.filter((x) => x !== h); tone = {}; delete next[h]
      step('goneMove', `${value} is gone, and nobody had to shift.`, { kind: 'good' })
      return f
    }
    let cur = h
    step('goneStart', 'Walk from the start, always looking one node ahead.', { note: `cur = ${val(cur)}`, marks: [['cur', cur]] })
    while (next[cur] !== null) {
      const after: number = next[cur]!, hit = val(after) === value
      count++; tone = { [cur]: 'look', [after]: hit ? 'bad' : 'gold' }
      step('goneLook', `Is the next one ${value}? ${hit ? 'Yes!' : `No, it is ${val(after)}.`}`, { note: `${val(after)} == ${value} is ${hit}`, marks: [['cur', cur], ['after', after]] })
      if (hit) {
        next[cur] = next[after]
        step('goneSkip', `Let ${val(cur)} skip over ${value}${next[cur] === null ? ' and become the end' : ` and point to ${val(next[cur]!)}`}.`, { kind: 'move', note: `next = ${next[cur] === null ? 'end' : val(next[cur]!)}`, marks: [['cur', cur]] })
        nodes = nodes.filter((x) => x.id !== after); order = order.filter((x) => x !== after); delete next[after]; tone = {}
        step('goneSkip', `${value} is out of the chain.`, { kind: 'good' })
        return f
      }
      cur = after; tone = { [cur]: 'look' }
      step('goneWalk', `Step to ${val(cur)}.`, { note: `cur = ${val(cur)}`, marks: [['cur', cur]] })
    }
    tone = {}
    step('', `Reached the end. ${value} is not in the list.`, { kind: 'bad' })
  }
  if (op === 'search') {
    let cur: number | null = head, place = 0
    step('findStart', cur === null ? 'The list is empty.' : 'Start at head. We can’t jump to the middle like in an array.', { note: 'place = 0', marks: cur === null ? [] : [['cur', cur]] })
    while (cur !== null) {
      const hit = val(cur) === value
      count++; tone[cur] = 'look'
      step('findLook', `Is ${val(cur)} the one? ${hit ? 'Yes!' : 'No.'}`, { note: `${val(cur)} == ${value} is ${hit}`, marks: [['cur', cur]] })
      if (hit) { tone[cur] = 'done'; step('findYes', `Found ${value} at place ${place}, after ${count} ${count === 1 ? 'look' : 'looks'}.`, { kind: 'good', note: `return ${place}`, marks: [['cur', cur]] }); return f }
      tone[cur] = 'far'; cur = next[cur]; place++
      if (cur !== null) step('findWalk', 'Follow the link.', { note: `place = ${place}`, marks: [['cur', cur]] })
    }
    tone = {}
    step('findNo', `Reached the end. ${value} is not in the list.`, { kind: 'bad', note: 'return -1' })
  }
  if (op === 'reverse') {
    let prev: number | null = null, cur: number | null = head
    const m = (): [string, number | null][] => [['prev', prev], ['cur', cur]]
    step('backStart', 'Nobody moves. We only turn every arrow around.', { note: 'prev = end', marks: m() })
    while (cur !== null) {
      const after: number | null = next[cur]
      tone = { [cur]: 'look' }
      step('backKeep', after === null ? 'There is nothing after this one.' : `Remember ${val(after)} first, or the rest of the list would be lost.`, { note: `after = ${after === null ? 'end' : val(after)}`, marks: [...m(), ['after', after]] })
      next[cur] = prev; count++
      step('backFlip', prev === null ? `${val(cur)} becomes the end.` : `Turn the arrow: ${val(cur)} now points back to ${val(prev)}.`, { kind: 'move', note: `next = ${prev === null ? 'end' : val(prev)}`, marks: [...m(), ['after', after]] })
      prev = cur; cur = after; tone = {}
      step('backStep', cur === null ? 'No more nodes.' : 'Step forward.', { note: `prev = ${val(prev)}, cur = ${cur === null ? 'end' : val(cur)}`, marks: m() })
    }
    head = prev; order.reverse()
    step('backHead', 'Move head to the other side. Reversed!', { kind: 'good', note: `head = ${head === null ? 'end' : val(head)}` })
  }
  return f
}

/* ================================ STEPS: HANOI ================================ */

export const PEGS = ['A', 'B', 'C']
export type Call = { n: number; from: number; helper: number; to: number }
export type HanoiFrame = Step & { size: number; pegs: number[][]; hand: { disk: number; peg: number } | null; stack: Call[]; route: [number, number] | null; moves: number }

export const freshTower = (size: number, say = 'Press Play and watch one function call itself.'): HanoiFrame =>
  ({ tags: [''], say, note: '', kind: 'info', size, pegs: [Array.from({ length: size }, (_, i) => size - i), [], []], hand: null, stack: [], route: null, moves: 0 })

export function hanoiSteps(size: number): HanoiFrame[] {
  const first = freshTower(size), out = [first]
  const pegs = first.pegs.map((p) => [...p]), stack: Call[] = []
  let moves = 0
  const step = (tags: string, say: string, note: string, kind: Kind, route: [number, number] | null) =>
    out.push({ tags: tags.split(' '), say, note, kind, size, pegs: pegs.map((p) => [...p]), hand: null, stack: stack.map((c) => ({ ...c })), route, moves })
  const small = (n: number) => (n === 1 ? 'the smallest disk' : `the top ${n} disks`)
  const go = (n: number, from: number, helper: number, to: number, tag: string) => {
    stack.push({ n, from, helper, to })
    step(`${tag} call`, `Job: take ${small(n)} from ${PEGS[from]} to ${PEGS[to]}.${n > 1 ? ` Too many at once, so first clear ${n - 1 === 1 ? 'the small one' : `${n - 1} of them`} out of the way.` : ''}`, `n = ${n}`, 'info', [from, to])
    if (n > 1) go(n - 1, from, to, helper, 'away')
    pegs[to].push(pegs[from].pop()!); moves++
    step(n === 1 ? 'one' : 'big', `Move ${moves}: disk ${n} goes from ${PEGS[from]} to ${PEGS[to]}.`, `disk ${n}: ${PEGS[from]} to ${PEGS[to]}`, 'move', [from, to])
    if (n > 1) go(n - 1, helper, from, to, 'home')
    stack.pop()
  }
  go(size, 0, 1, 2, '')
  step('end', `Solved in ${moves} moves. Nobody can do it in fewer.`, '', 'good', null)
  return out
}

/** one turn by a person; null when nothing changes */
export function hanoiTurn(f: HanoiFrame, peg: number): HanoiFrame {
  const pegs = f.pegs.map((p) => [...p]), best = 2 ** f.size - 1
  const base = { ...f, pegs, tags: [''], note: '', route: null, stack: [] }
  if (!f.hand) {
    const disk = pegs[peg].at(-1)
    if (!disk) return { ...base, say: `Peg ${PEGS[peg]} is empty. Pick a peg with a disk.`, kind: 'bad' }
    pegs[peg].pop()
    return { ...base, hand: { disk, peg }, say: `Disk ${disk} is in your hand. Where should it go?`, kind: 'info' }
  }
  const { disk, peg: from } = f.hand, top = pegs[peg].at(-1)
  if (top && top < disk) return { ...base, say: `Disk ${disk} is bigger than disk ${top}, so it can't sit on it.`, kind: 'bad' }
  pegs[peg].push(disk)
  const moves = f.moves + (from === peg ? 0 : 1), won = pegs[2].length === f.size
  return {
    ...base, hand: null, moves, kind: won ? 'good' : 'move', tags: won ? ['end'] : [''],
    say: won ? (moves === best ? `Perfect! ${moves} moves is the best possible.` : `You did it in ${moves} moves. The best possible is ${best}. Try again?`) : from === peg ? 'Back where it was.' : `Move ${moves}. You need at least ${best}.`,
  }
}
