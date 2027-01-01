// N-Queens and the Huffman tree: the code people read, and a recording of every step.
import type { Lang } from './snippets'
import type { Step } from './basics'

export const WORDS = ['ABRACADABRA', 'BANGLADESH', 'MISSISSIPPI', 'BOOKKEEPER'] as const

/* ================================ CODE ================================ */
const indent = (s: string) => s.split('\n').map((l) => (l ? '    ' + l : l)).join('\n')
const statics = (s: string) => s.replace(/^(void|int) (?=\w+\()/gm, 'static $1 ')

const QUEENS_CORE = `int isSafe(int row, int col) {
    for (int r = 0; r < row; r++) {
        if (queen[r] == col) return 0;            //@hit
        if (row - r == col - queen[r]) return 0;  //@hit
        if (row - r == queen[r] - col) return 0;  //@hit
    }
    return 1;                          //@safe
}

int solve(int row) {
    if (row == N) return 1;            //@end
    for (int col = 0; col < N; col++) {
        if (isSafe(row, col) == 1) {   //@look
            queen[row] = col;          //@put
            if (solve(row + 1) == 1) return 1;  //@down
        }
    }
    return 0;                          //@back
}`
const showQueens = (p: string) => `if (solve(0) == 1) {
    for (int r = 0; r < N; r++) ${p}
}`
export const QUEENS: Record<Lang, string> = {
  c: `#include <stdio.h>

#define N {{SIZE}}

int queen[N];   // queen[row] = the column of its queen

${QUEENS_CORE}

int main() {
${indent(showQueens('printf("row %d: column %d\\n", r, queen[r]);'))}
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;

const int N = {{SIZE}};

int queen[N];   // queen[row] = the column of its queen

${QUEENS_CORE}

int main() {
${indent(showQueens('cout << "row " << r << ": column " << queen[r] << endl;'))}
    return 0;
}`,
  java: `class Main {
    static final int N = {{SIZE}};
    static int[] queen = new int[N];   // queen[row] = the column of its queen

${indent(statics(QUEENS_CORE))}

    public static void main(String[] args) {
${indent(indent(showQueens('System.out.println("row " + r + ": column " + queen[r]);')))}
    }
}`,
  python: `N = {{SIZE}}
queen = [0] * N   # queen[row] = the column of its queen

def is_safe(row, col):
    for r in range(row):
        if queen[r] == col:            #@hit
            return False               #@hit
        if row - r == abs(col - queen[r]):   #@hit
            return False               #@hit
    return True                        #@safe

def solve(row):
    if row == N:                       #@end
        return True                    #@end
    for col in range(N):
        if is_safe(row, col):          #@look
            queen[row] = col           #@put
            if solve(row + 1):         #@down
                return True
    return False                       #@back

if solve(0):
    for r in range(N):
        print(f"row {r}: column {queen[r]}")`,
}

const HUFF_CORE = `int smallest() {                       // the lightest tree that is still free
    int best = -1;
    for (int i = 0; i < n; i++) {
        if (used[i] == 0 && (best == -1 || weight[i] < weight[best])) best = i;
    }
    used[best] = 1;
    return best;
}`
const HUFF_BUILD = `int trees = n;
while (trees > 1) {
    int a = smallest();                //@first
    int b = smallest();                //@second
    zero[n] = a;                       //@join
    one[n] = b;                        //@join
    weight[n] = weight[a] + weight[b]; //@join
    n++;
    trees--;
}`
export const HUFFMAN: Record<Lang, string> = {
  c: `#include <stdio.h>

char text[] = "{{WORD}}";
int weight[60], zero[60], one[60], used[60];
char letter[60];
char code[30];
int n = 0;

${HUFF_CORE}

void printCodes(int node, int depth) {
    if (letter[node] != 0) {
        code[depth] = 0;
        printf("%c = %s\\n", letter[node], code);  //@code
        return;
    }
    code[depth] = '0';
    printCodes(zero[node], depth + 1);
    code[depth] = '1';
    printCodes(one[node], depth + 1);
}

int main() {
    for (char c = 'A'; c <= 'Z'; c++) {
        int count = 0;
        for (int i = 0; text[i] != 0; i++) {
            if (text[i] == c) count++; //@count
        }
        if (count > 0) { letter[n] = c; weight[n] = count; n++; }
    }
${indent(HUFF_BUILD)}
    printCodes(n - 1, 0);              //@walk
    return 0;
}`,
  cpp: `#include <iostream>
#include <string>
using namespace std;

string text = "{{WORD}}";
int weight[60], zero[60], one[60], used[60];
char letter[60];
int n = 0;

${HUFF_CORE}

void printCodes(int node, string code) {
    if (letter[node] != 0) {
        cout << letter[node] << " = " << code << endl;  //@code
        return;
    }
    printCodes(zero[node], code + "0");
    printCodes(one[node], code + "1");
}

int main() {
    for (char c = 'A'; c <= 'Z'; c++) {
        int count = 0;
        for (char x : text) {
            if (x == c) count++;       //@count
        }
        if (count > 0) { letter[n] = c; weight[n] = count; n++; }
    }
${indent(HUFF_BUILD)}
    printCodes(n - 1, "");             //@walk
    return 0;
}`,
  java: `class Main {
    static String text = "{{WORD}}";
    static int[] weight = new int[60], zero = new int[60], one = new int[60], used = new int[60];
    static char[] letter = new char[60];
    static int n = 0;

${indent(statics(HUFF_CORE))}

    static void printCodes(int node, String code) {
        if (letter[node] != 0) {
            System.out.println(letter[node] + " = " + code);  //@code
            return;
        }
        printCodes(zero[node], code + "0");
        printCodes(one[node], code + "1");
    }

    public static void main(String[] args) {
        for (char c = 'A'; c <= 'Z'; c++) {
            int count = 0;
            for (int i = 0; i < text.length(); i++) {
                if (text.charAt(i) == c) count++;  //@count
            }
            if (count > 0) { letter[n] = c; weight[n] = count; n++; }
        }
${indent(indent(HUFF_BUILD))}
        printCodes(n - 1, "");         //@walk
    }
}`,
  python: `text = "{{WORD}}"

# one small tree for every letter: [weight, letter, zero side, one side]
trees = []
for c in sorted(set(text)):
    trees.append([text.count(c), c, None, None])   #@count

def smallest():                        # take out the lightest tree
    best = 0
    for i in range(len(trees)):
        if trees[i][0] < trees[best][0]:
            best = i
    return trees.pop(best)

while len(trees) > 1:
    a = smallest()                     #@first
    b = smallest()                     #@second
    trees.append([a[0] + b[0], "", a, b])   #@join

def print_codes(tree, code):
    if tree[1] != "":
        print(tree[1], "=", code)      #@code
        return
    print_codes(tree[2], code + "0")
    print_codes(tree[3], code + "1")

print_codes(trees[0], "")              #@walk`,
}

/* ================================ STEPS ================================ */
export type QueenFrame = Step & { n: number; q: (number | null)[]; look: [number, number] | null; hit: number | null; tries: number; backs: number }
export function queenSteps(n: number): QueenFrame[] {
  const q: (number | null)[] = Array(n).fill(null), out: QueenFrame[] = [], small = n < 7
  let tries = 0, backs = 0
  const step = (tags: string, say: string, bn: string, note = '', kind: Step['kind'] = 'info', look: [number, number] | null = null, hit: number | null = null) =>
    out.push({ tags: tags.split(' '), say, bn, note, kind, n, q: [...q], look, hit, tries, backs })
  step('', `${n} queens, ${n} rows. The red lines show where a queen can move. No other queen may stand on them.`, `${n}টা রানি, ${n}টা সারি। লাল দাগ দেখায় রানি কোথায় যেতে পারে। সেখানে আর কোনো রানি থাকতে পারবে না।`)
  const solve = (row: number): boolean => {
    if (row === n) { step('end', `Solved after trying ${tries} squares and going back ${backs} times. No queen stands on a red line.`, `সমাধান হয়েছে। ${tries}টা ঘর দেখা হয়েছে, ${backs} বার ফিরতে হয়েছে। কোনো রানি লাল দাগে নেই।`, `row == ${n}`, 'good'); return true }
    let red = 0
    for (let c = 0; c < n; c++) {
      tries++
      const h = q.findIndex((k, r) => r < row && k !== null && (k === c || Math.abs(k - c) === row - r))
      // a big board has too many squares to show each look, so only the queens' moves are shown there
      if (h >= 0) { red++; if (small) step('look hit', `Row ${row}, column ${c}? No. The queen in row ${h} can move there, ${q[h] === c ? 'down the column' : 'on the diagonal'}.`, `${row} নম্বর সারি, ${c} নম্বর কলাম? না। ${h} নম্বর সারির রানি ${q[h] === c ? 'কলাম বরাবর' : 'কোনাকুনি'} ওখানে যেতে পারে।`, `isSafe(${row}, ${c}) is false`, 'info', [row, c], h); continue }
      q[row] = c
      const skip = !small && red ? [`${red} ${red === 1 ? 'square was' : 'squares were'} red. `, `${red}টা ঘর লাল ছিল। `] : ['', '']
      step('safe put', `Row ${row}: ${skip[0]}Column ${c} has no red line. Put a queen there.`, `${row} নম্বর সারি: ${skip[1]}${c} নম্বর কলামে লাল দাগ নেই। সেখানে রানি বসাও।`, `queen[${row}] = ${c}`, 'move', [row, c])
      if (solve(row + 1)) return true
      q[row] = null; backs++
      step('back', `Every free square in row ${row + 1} is red. Go back, take the queen of row ${row} away and try further right.`, `${row + 1} নম্বর সারির বাকি সব ঘর লাল। ফিরে গিয়ে ${row} নম্বর সারির রানি তোলো, আরও ডানে চেষ্টা করো।`, `solve(${row + 1}) is false`, 'bad', [row, c])
    }
    return false
  }
  solve(0)
  if (out.length < 300) return out
  // 16 queens need thousands of steps: show the beginning, then the last climb to the top
  const from = out.findLastIndex((f) => f.kind === 'bad'), jump = out[from], left = from - 30
  const bridge: QueenFrame = { ...jump, tags: [''], note: '', kind: 'info', look: null, say: `It goes on like this. We jump over ${left} steps: ${jump.tries} squares tried, ${jump.backs} times back.`, bn: `এভাবেই চলতে থাকে। আমরা ${left}টা ধাপ পার হয়ে যাচ্ছি: ${jump.tries}টা ঘর দেখা, ${jump.backs} বার ফেরা।` }
  return [...out.slice(0, 30), bridge, ...out.slice(from + 1)]
}

export type HTree = { id: number; w: number; ch: string; zero: number | null; one: number | null }
export type HuffFrame = Step & { word: string; nodes: HTree[]; pick: number[]; codes: [string, string][]; path: string; place: Record<number, [number, number]> }
export function huffmanSteps(word: string): HuffFrame[] {
  const letters = [...new Set(word)].sort(), nodes: HTree[] = letters.map((ch, id) => ({ id, ch, w: [...word].filter((x) => x === ch).length, zero: null, one: null }))
  const free = new Set(nodes.map((x) => x.id)), out: HuffFrame[] = [], codes: [string, string][] = []
  let pick: number[] = []
  const place: HuffFrame['place'] = {}
  const step = (tags: string, say: string, bn: string, note = '', kind: Step['kind'] = 'info', path = '') => out.push({ tags: tags.split(' '), say, bn, note, kind, word, nodes: nodes.map((x) => ({ ...x })), pick: [...pick], codes: [...codes], path, place })
  const name = (i: number) => (nodes[i].ch ? `${nodes[i].ch} (${nodes[i].w})` : `the tree with ${nodes[i].w}`), nameBn = (i: number) => (nodes[i].ch ? `${nodes[i].ch} (${nodes[i].w})` : `${nodes[i].w} ওজনের tree`)
  step('', `How can ${word} be written with as few bits as possible? Press Play.`, `${word} সবচেয়ে কম বিটে কীভাবে লেখা যায়? Play চাপো।`)
  step('count', 'Count the letters. Every letter starts as its own small tree.', 'অক্ষরগুলো গোনো। প্রতিটা অক্ষর শুরুতে নিজেই একটা ছোট tree।', nodes.map((x) => `${x.ch}:${x.w}`).join(' '))
  const smallest = () => { let b = -1; for (const x of nodes) if (free.has(x.id) && (b < 0 || x.w < nodes[b].w)) b = x.id; free.delete(b); return b }
  while (free.size > 1) {
    const a = smallest(); pick = [a]
    step('first', `The lightest tree is ${name(a)}.`, `সবচেয়ে হালকা হলো ${nameBn(a)}।`, `a = ${nodes[a].w}`)
    const b = smallest(); pick = [a, b]
    step('second', `The next lightest is ${name(b)}.`, `তার পরের হালকাটা ${nameBn(b)}।`, `b = ${nodes[b].w}`)
    const id = nodes.length; nodes.push({ id, ch: '', w: nodes[a].w + nodes[b].w, zero: a, one: b }); free.add(id); pick = [id]
    step('join', `Join them under a new top: ${nodes[a].w} + ${nodes[b].w} = ${nodes[id].w}.`, `নতুন মাথার নিচে জোড়া দাও: ${nodes[a].w} + ${nodes[b].w} = ${nodes[id].w}।`, `weight = ${nodes[id].w}`, 'move')
  }
  pick = []
  const top = nodes.length - 1
  step('walk', 'One tree is left. Walk down: left writes 0, right writes 1.', 'একটাই tree বাকি। নিচে নামো: বামে 0, ডানে 1।')
  const go = (i: number, code: string) => { const x = nodes[i]; if (x.ch) { codes.push([x.ch, code || '0']); pick = [i]; step('code', `${x.ch} is ${code}. It appears ${x.w} ${x.w === 1 ? 'time' : 'times'}, so it costs ${x.w * code.length} bits.`, `${x.ch} হলো ${code}। আছে ${x.w} বার, তাই খরচ ${x.w * code.length} বিট।`, `${x.ch} = ${code}`, 'good', code); return } go(x.zero!, code + '0'); go(x.one!, code + '1') }
  go(top, '')
  const bits = codes.reduce((t, [ch, c]) => t + nodes.find((x) => x.ch === ch)!.w * c.length, 0)
  pick = []
  step('', `${word} needs ${bits} bits now. As plain text it needs ${word.length * 8}.`, `${word} লিখতে এখন লাগে ${bits} বিট। সাধারণ লেখায় লাগে ${word.length * 8}।`, '', 'good')
  // where every node ends up: leaves side by side, tops above their children
  let x = 0
  const put = (i: number): [number, number] => { const k = nodes[i]; if (k.ch) return (place[i] = [x++, 0]); const a = put(k.zero!), b = put(k.one!); return (place[i] = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 1]) }
  put(top)
  return out
}
