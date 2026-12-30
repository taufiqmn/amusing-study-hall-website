import type { L, Text } from '@/lib/lang'
import type { Task } from '@/components/journey/check'

// Practice questions are made on the spot from random numbers, so the game has no end.
// `out` is worked out here and tested against real Python.

export type Question = { topic: string; level: number; ask: L; code?: string; why: L } & (
  | { kind: 'type'; out: string }
  | { kind: 'mcq'; options: Text[]; right: number }
  | { kind: 'code'; task: Task; start?: string }
)
export const LEVELS: { name: L; line: L; points: number }[] = [
  { name: { en: 'Beginner', bn: 'একদম নতুন' }, line: { en: 'print, variables and simple maths', bn: 'print, [variable] আর সহজ হিসাব' }, points: 10 },
  { name: { en: 'Easy', bn: 'সহজ' }, line: { en: 'Words, input and if', bn: 'লেখা, input আর if' }, points: 20 },
  { name: { en: 'Medium', bn: 'মাঝারি' }, line: { en: 'Loops and lists', bn: '[loop] আর [list]' }, points: 30 },
  { name: { en: 'Hard', bn: 'কঠিন' }, line: { en: 'Functions, dictionaries and tricks', bn: '[function], [dictionary] আর কৌশল' }, points: 40 },
]

const b = (en: string, bn: string): L => ({ en, bn })
const int = (a: number, z: number) => a + Math.floor(Math.random() * (z - a + 1))
const one = <T,>(a: readonly T[]) => a[int(0, a.length - 1)]
const some = <T,>(a: readonly T[], n: number) => [...a].sort(() => Math.random() - 0.5).slice(0, n)
const WORDS = ['python', 'mango', 'river', 'school', 'tiger', 'boat', 'lychee', 'window'] as const, NAMES = ['Mina', 'Raju', 'Rafi', 'Nadia', 'Tania'] as const
const PRINTS = b('What does this print?', 'এটা কী দেখাবে?')
type Q = Omit<Extract<Question, { kind: 'type' }>, 'level' | 'topic' | 'kind' | 'ask'>
const typed = (q: Q) => ({ kind: 'type' as const, ask: PRINTS, ...q })
const task = (ask: L, answer: string, why: L, o: Partial<Task> & { start?: string } = {}) => { const { start, ...t } = o; return { kind: 'code' as const, ask, why, start, task: { answer, ...t } } }
const mcq = (ask: L, right: Text, wrong: Text[], why: L, code?: string) => ({ kind: 'mcq' as const, ask, code, why, options: [right, ...wrong], right: 0 })
type Make = () => ReturnType<typeof typed> | ReturnType<typeof task> | ReturnType<typeof mcq>
const LOOP = { re: '\\b(for|while)\\b', say: b('This one needs a loop.', 'এখানে [loop] লাগবে।') }

export const MAKERS: Record<string, Make>[] = [
  {
    add: () => { const x = int(3, 30), y = int(2, 20), op = one(['+', '-', '*'] as const), r = op === '+' ? x + y : op === '-' ? x - y : x * y; return typed({ code: `a = ${x}\nb = ${y}\nprint(a ${op} b)`, out: `${r}`, why: b(`a is ${x} and b is ${y}, so ${x} ${op} ${y} = ${r}.`, `a হলো ${x}, b হলো ${y}, তাই ${x} ${op} ${y} = ${r}।`) }) },
    order: () => { const x = int(2, 9), y = int(2, 9), z = int(2, 5); return typed({ code: `print(${x} + ${y} * ${z})`, out: `${x + y * z}`, why: b(`Times comes first: ${y} * ${z} = ${y * z}. Then add ${x}.`, `আগে গুণ: ${y} * ${z} = ${y * z}। তারপর ${x} যোগ।`) }) },
    whole: () => { const x = int(10, 40), y = int(3, 7); return typed({ code: `print(${x} // ${y})`, out: `${Math.floor(x / y)}`, why: b(`// drops the part after the dot. ${y} fits into ${x} exactly ${Math.floor(x / y)} times.`, `// দশমিকের অংশ ফেলে দেয়। ${x}-এর ভেতরে ${y} পুরো ${Math.floor(x / y)} বার আছে।`) }) },
    rest: () => { const x = int(10, 40), y = int(3, 7); return typed({ code: `print(${x} % ${y})`, out: `${x % y}`, why: b(`% gives the remainder: ${x} = ${Math.floor(x / y)} times ${y} and ${x % y} left.`, `% দেয় [remainder]: ${x} = ${y} × ${Math.floor(x / y)}, বাকি ${x % y}।`) }) },
    glue: () => { const x = int(1, 9), y = int(1, 9); return typed({ code: `print("${x}" + "${y}")`, out: `${x}${y}`, why: b('Inside quotes they are text, and + glues text together.', '[quotes]-এর ভেতরে এগুলো লেখা, আর + লেখা জোড়া লাগায়।') }) },
    repeat: () => { const w = one(['ha', 'no', 'go', 'la'] as const), n = int(2, 4); return typed({ code: `print("${w}" * ${n})`, out: w.repeat(n), why: b(`Text times ${n} repeats it ${n} times.`, `লেখাকে ${n} দিয়ে গুণ করলে ${n} বার আসে।`) }) },
    change: () => { const x = int(2, 20), y = int(2, 9); return typed({ code: `x = ${x}\nx = x + ${y}\nx = x - 1\nprint(x)`, out: `${x + y - 1}`, why: b(`x goes ${x}, then ${x + y}, then ${x + y - 1}.`, `x হয় ${x}, তারপর ${x + y}, তারপর ${x + y - 1}।`) }) },
    copy: () => { const x = int(2, 20), y = int(21, 40); return typed({ code: `a = ${x}\nb = a\na = ${y}\nprint(b)`, out: `${x}`, why: b(`b took the value ${x}. Changing a later does not touch b.`, `b নিয়েছে ${x}। পরে a বদলালেও b বদলায় না।`) }) },
    name: () => mcq(b('Which one can be the name of a variable?', 'কোনটা [variable]-এর নাম হতে পারে?'), one(['total_marks', 'player1', '_score', 'myAge']), some(['1player', 'total marks', 'my-age', 'class', 'a+b'], 3), b('Letters, numbers and _ only, no number first, no spaces, and no Python word like class.', 'শুধু অক্ষর, সংখ্যা আর _। শুরুতে সংখ্যা নয়, ফাঁকা নয়, class-এর মতো Python-এর নিজের শব্দও নয়।')),
    line: () => { const n = one(NAMES); return mcq(b(`Which line shows ${n} on the screen?`, `কোন লাইনটা পর্দায় ${n} দেখাবে?`), `print("${n}")`, [`print(${n})`, `Print("${n}")`, `print("${n}"`], b('Quotes around text, small letters in print, and both brackets.', 'লেখার দুই পাশে ", print ছোট হাতের, আর দুটো বন্ধনী।')) },
    wprint: () => { const n = one(NAMES), w = one(WORDS); return task(b(`Print two lines: \`${n}\` and then \`${w}\`.`, `দুটো লাইন print করো: \`${n}\`, তারপর \`${w}\`।`), `print("${n}")\nprint("${w}")`, b('One print() makes one line.', 'একটা print() একটা লাইন বানায়।')) },
    wmath: () => { const p = int(5, 60), n = int(3, 12); return task(b(`One pen costs ${p} taka. Use a variable for the price and print the cost of ${n} pens.`, `একটা কলমের দাম ${p} টাকা। দামটা [variable]-এ রেখে ${n}টা কলমের দাম print করো।`), `price = ${p}\nprint(price * ${n})`, b(`${p} * ${n} = ${p * n}.`, `${p} * ${n} = ${p * n}।`), { must: [{ re: '\\w+\\s*=\\s*\\d+', say: b('Put the price into a variable first.', 'আগে দামটা [variable]-এ রাখো।') }] }) },
  },
  {
    len: () => { const w = one(WORDS); return typed({ code: `print(len("${w}"))`, out: `${w.length}`, why: b(`len() counts the letters of ${w}.`, `len() ${w}-এর অক্ষর গোনে।`) }) },
    index: () => { const w = one(WORDS), i = int(0, 3); return typed({ code: `w = "${w}"\nprint(w[${i}])`, out: w[i], why: b(`Counting starts at 0, so number ${i} is ${w[i]}.`, `গোনা শুরু 0 থেকে, তাই ${i} নম্বর হলো ${w[i]}।`) }) },
    upper: () => { const n = one(NAMES), up = Math.random() < 0.5; return typed({ code: `print("${n}".${up ? 'upper' : 'lower'}())`, out: up ? n.toUpperCase() : n.toLowerCase(), why: b(up ? 'upper() makes big letters.' : 'lower() makes small letters.', up ? 'upper() বড় হাতের অক্ষর বানায়।' : 'lower() ছোট হাতের অক্ষর বানায়।') }) },
    if: () => { const x = int(1, 20), y = int(5, 15), r = x > y ? 'yes' : 'no'; return typed({ code: `x = ${x}\nif x > ${y}:\n    print("yes")\nelse:\n    print("no")`, out: r, why: b(`Is ${x} bigger than ${y}? ${x > y ? 'Yes, so the first path runs.' : 'No, so else runs.'}`, `${x} কি ${y}-এর চেয়ে বড়? ${x > y ? 'হ্যাঁ, তাই প্রথম পথ।' : 'না, তাই else।'}`) }) },
    and: () => { const x = int(1, 12), w = one(['and', 'or'] as const), p = x > 4, q = x < 8, r = w === 'and' ? p && q : p || q; return typed({ code: `x = ${x}\nprint(x > 4 ${w} x < 8)`, out: r ? 'True' : 'False', why: b(`x > 4 is ${p ? 'True' : 'False'}, x < 8 is ${q ? 'True' : 'False'}. ${w === 'and' ? 'and needs both.' : 'or needs only one.'}`, `x > 4 হলো ${p ? 'True' : 'False'}, x < 8 হলো ${q ? 'True' : 'False'}। ${w === 'and' ? 'and-এ দুটোই লাগে।' : 'or-এ একটা হলেই হয়।'}`) }) },
    ladder: () => { const m = one([85, 80, 60, 35, 33, 20]), r = m >= 80 ? 'A' : m >= 50 ? 'B' : m >= 33 ? 'C' : 'F'; return typed({ code: `m = ${m}\nif m >= 80:\n    print("A")\nelif m >= 50:\n    print("B")\nelif m >= 33:\n    print("C")\nelse:\n    print("F")`, out: r, why: b(`Python asks from the top and stops at the first true one. For ${m} that is ${r}.`, `Python উপর থেকে জিজ্ঞেস করে, প্রথম সত্যিটায় থামে। ${m}-এর জন্য সেটা ${r}।`) }) },
    fstr: () => { const n = one(NAMES), a = int(10, 19); return typed({ code: `name = "${n}"\nage = ${a}\nprint(f"{name} is {age + 1}")`, out: `${n} is ${a + 1}`, why: b('In an f-string, whatever is inside { } is worked out first.', 'f-string-এ { } এর ভেতরেরটা আগে হিসাব হয়।') }) },
    asktype: () => mcq(b('Somebody types 25. What is x?', 'কেউ 25 টাইপ করল। x কী?'), b('The text "25"', '"25" লেখাটা'), [b('The number 25', '25 সংখ্যাটা'), b('An error', 'একটা [error]'), b('Nothing', 'কিছুই না')], b('input() always gives text. int(input()) gives a number.', 'input() সবসময় লেখা দেয়। int(input()) দেয় সংখ্যা।'), 'x = input()'),
    equal: () => { const x = int(3, 50); return mcq(b(`Which line asks if x is equal to ${x}?`, `x কি ${x}-এর সমান, কোন লাইনটা জিজ্ঞেস করে?`), `if x == ${x}:`, [`if x = ${x}:`, `if x == ${x}`, `if (x) is = ${x}:`], b('Two == to ask, and a colon at the end.', 'জিজ্ঞেস করতে দুটো ==, আর শেষে :।')) },
    wdiv: () => { const k = one([3, 5, 7, 10]); return task(b(`Read a number. Print \`yes\` if it can be divided by ${k} with nothing left, otherwise \`no\`.`, `একটা সংখ্যা পড়ো। ${k} দিয়ে নিঃশেষে ভাগ গেলে \`yes\`, না হলে \`no\` print করো।`), `n = int(input())\nif n % ${k} == 0:\n    print("yes")\nelse:\n    print("no")`, b(`Nothing left means n % ${k} == 0.`, `নিঃশেষে মানে n % ${k} == 0।`), { stdin: [[`${k * 4}`], [`${k * 4 + 1}`], ['0']] }) },
    wbig: () => { const big = Math.random() < 0.5; return task(b(`Read two numbers, one per line, and print the ${big ? 'bigger' : 'smaller'} one.`, `দুটো সংখ্যা পড়ো, আলাদা লাইনে। ${big ? 'বড়টা' : 'ছোটটা'} print করো।`), `a = int(input())\nb = int(input())\nif a ${big ? '>' : '<'} b:\n    print(a)\nelse:\n    print(b)`, b('Read both, then compare them with if.', 'দুটোই পড়ো, তারপর if দিয়ে তুলনা করো।'), { stdin: [['4', '9'], ['12', '3'], ['5', '5']] }) },
    whello: () => task(b('Read a name and print `Hello, ` with the name after it, like `Hello, Mina`.', 'একটা নাম পড়ো আর `Hello, Mina` এর মতো করে print করো।'), 'name = input()\nprint("Hello, " + name)', b('"Hello, " + name glues them, or use f"Hello, {name}".', '"Hello, " + name জোড়া লাগায়, অথবা f"Hello, {name}"।'), { stdin: [['Mina'], ['Rafi']] }),
  },
  {
    sum: () => { const n = int(3, 6), s = (n * (n - 1)) / 2; return typed({ code: `t = 0\nfor i in range(${n}):\n    t = t + i\nprint(t)`, out: `${s}`, why: b(`range(${n}) gives ${Array.from({ length: n }, (_, i) => i).join(', ')}. Together that is ${s}.`, `range(${n}) দেয় ${Array.from({ length: n }, (_, i) => i).join(', ')}। যোগ করলে ${s}।`) }) },
    row: () => { const a = int(1, 4), z = a + int(3, 5), r = Array.from({ length: z - a }, (_, i) => a + i); return typed({ code: `for i in range(${a}, ${z}):\n    print(i, end=" ")`, out: r.join(' '), why: b(`It starts at ${a} and stops before ${z}.`, `${a} থেকে শুরু, ${z}-এর আগেই শেষ।`) }) },
    step: () => { const k = int(2, 4), z = k * 3 + 1; return typed({ code: `for i in range(0, ${z}, ${k}):\n    print(i, end=" ")`, out: [0, k, 2 * k, 3 * k].join(' '), why: b(`The third number is the step: jump by ${k} each time.`, `তৃতীয় সংখ্যাটা হলো লাফ: প্রতিবার ${k} করে।`) }) },
    item: () => { const l = [int(1, 9), int(10, 19), int(20, 29), int(30, 39)], i = int(1, 3); return typed({ code: `n = [${l.join(', ')}]\nprint(n[${i}])`, out: `${l[i]}`, why: b(`Places are 0, 1, 2, 3. Place ${i} holds ${l[i]}.`, `ঘরগুলো 0, 1, 2, 3। ${i} নম্বর ঘরে ${l[i]}।`) }) },
    last: () => { const l = [int(1, 9), int(10, 19), int(20, 29)]; return typed({ code: `n = [${l.join(', ')}]\nn.append(${l[0] + 40})\nprint(n[-1], len(n))`, out: `${l[0] + 40} 4`, why: b('append adds at the end, and -1 means the last place.', 'append শেষে যোগ করে, আর -1 মানে শেষ ঘর।') }) },
    count: () => { const l = Array.from({ length: 5 }, () => int(1, 20)), c = l.filter((x) => x > 10).length; return typed({ code: `c = 0\nfor x in [${l.join(', ')}]:\n    if x > 10:\n        c = c + 1\nprint(c)`, out: `${c}`, why: b(`It counts the numbers bigger than 10: ${l.filter((x) => x > 10).join(', ') || 'none'}.`, `10-এর চেয়ে বড়গুলো গোনে: ${l.filter((x) => x > 10).join(', ') || 'একটাও নেই'}।`) }) },
    while: () => { const x = one([16, 32, 20, 40, 64]); let y = x, n = 0; while (y > 3) { y = Math.floor(y / 2); n++ } return typed({ code: `x = ${x}\nn = 0\nwhile x > 3:\n    x = x // 2\n    n = n + 1\nprint(n)`, out: `${n}`, why: b(`x is cut in half ${n} times until it is 3 or less.`, `x ${n} বার অর্ধেক হয়, যতক্ষণ না 3 বা কম হয়।`) }) },
    times: () => { const n = int(3, 6); return mcq(b('How many times does it print Hi?', 'Hi কতবার দেখাবে?'), `${n - 1}`, [`${n}`, `${n + 1}`, `${n - 2}`], b(`range(1, ${n}) stops before ${n}, so there are ${n - 1} rounds.`, `range(1, ${n}) থামে ${n}-এর আগে, তাই ${n - 1} পাক।`), `for i in range(1, ${n}):\n    print("Hi")`) },
    wrange: () => { const a = int(2, 9), z = a + int(4, 7); return task(b(`Print the numbers from ${a} to ${z}, one per line. Use a loop.`, `${a} থেকে ${z} পর্যন্ত সংখ্যা print করো, প্রতি লাইনে একটা। [loop] ব্যবহার করো।`), `for i in range(${a}, ${z + 1}):\n    print(i)`, b(`range(${a}, ${z + 1}) stops before ${z + 1}.`, `range(${a}, ${z + 1}) থামে ${z + 1}-এর আগে।`), { must: [LOOP] }) },
    wsum: () => { const l = Array.from({ length: 5 }, () => int(2, 30)); return task(b('Add all numbers of the list with a loop and print the total.', '[loop] দিয়ে [list]-এর সব সংখ্যা যোগ করে মোট print করো।'), `n = [${l.join(', ')}]\nt = 0\nfor x in n:\n    t = t + x\nprint(t)`, b('Start with 0 and add every number to it.', '0 দিয়ে শুরু করে প্রতিটা সংখ্যা যোগ করো।'), { start: `n = [${l.join(', ')}]\n`, must: [LOOP] }) },
    weven: () => { const l = Array.from({ length: 6 }, () => int(1, 30)); l[0] = 2 * int(2, 9); return task(b('Print only the even numbers of the list, one per line.', '[list]-এর শুধু জোড় সংখ্যাগুলো print করো, প্রতি লাইনে একটা।'), `n = [${l.join(', ')}]\nfor x in n:\n    if x % 2 == 0:\n        print(x)`, b('An if inside a loop: x % 2 == 0.', '[loop]-এর ভেতরে if: x % 2 == 0।'), { start: `n = [${l.join(', ')}]\n`, must: [LOOP] }) },
  },
  {
    call: () => { const x = int(2, 6), y = int(1, 5); return typed({ code: `def f(n):\n    return n * 2 + 1\n\nprint(f(${x}) + f(${y}))`, out: `${x * 2 + 1 + y * 2 + 1}`, why: b(`f(${x}) is ${x * 2 + 1} and f(${y}) is ${y * 2 + 1}.`, `f(${x}) হলো ${x * 2 + 1}, f(${y}) হলো ${y * 2 + 1}।`) }) },
    nest: () => { const x = int(2, 5); return typed({ code: `def f(n):\n    return n + 3\n\nprint(f(f(${x})))`, out: `${x + 6}`, why: b(`The inside runs first: ${x + 3}. Then once more: ${x + 6}.`, `ভেতরেরটা আগে: ${x + 3}। তারপর আবার: ${x + 6}।`) }) },
    none: () => typed({ code: 'def add(a, b):\n    a + b\n\nprint(add(2, 3))', out: 'None', why: b('There is no return, so the function hands back None.', 'return নেই, তাই [function] None ফেরত দেয়।') }),
    dict: () => { const x = int(5, 40), y = int(5, 40), z = int(1, 9); return typed({ code: `d = {"a": ${x}, "b": ${y}}\nd["a"] = d["a"] + ${z}\nprint(d["a"] - d["b"])`, out: `${x + z - y}`, why: b(`a becomes ${x + z}. Then ${x + z} - ${y} = ${x + z - y}.`, `a হয় ${x + z}। তারপর ${x + z} - ${y} = ${x + z - y}।`) }) },
    grid: () => { const x = int(2, 4), y = int(2, 5); return typed({ code: `c = 0\nfor i in range(${x}):\n    for j in range(${y}):\n        c = c + 1\nprint(c)`, out: `${x * y}`, why: b(`The inside loop runs ${y} times for each of the ${x} rounds: ${x} * ${y}.`, `বাইরের ${x} পাকের প্রতিটায় ভেতরেরটা ${y} বার চলে: ${x} * ${y}।`) }) },
    back: () => { const w = one(WORDS); return typed({ code: `print("${w}"[::-1])`, out: [...w].reverse().join(''), why: b('[::-1] reads the text from the end to the start.', '[::-1] লেখাটা শেষ থেকে শুরুর দিকে পড়ে।') }) },
    slice: () => { const w = one(['computer', 'elephant', 'notebook'] as const), a = int(1, 3), z = a + int(2, 3); return typed({ code: `print("${w}"[${a}:${z}])`, out: w.slice(a, z), why: b(`From place ${a} up to, but not including, place ${z}.`, `${a} নম্বর ঘর থেকে ${z} নম্বরের আগে পর্যন্ত।`) }) },
    comp: () => { const n = int(3, 5); return typed({ code: `print([x * x for x in range(${n})])`, out: `[${Array.from({ length: n }, (_, i) => i * i).join(', ')}]`, why: b('Every x from range is multiplied by itself and put into a list.', 'range-এর প্রতিটা x নিজের সাথে গুণ হয়ে [list]-এ যায়।') }) },
    swap: () => { const x = int(1, 9), y = int(10, 19); return typed({ code: `a = ${x}\nb = ${y}\na, b = b, a\nprint(a, b)`, out: `${y} ${x}`, why: b('Both change at the same time, so nothing is lost.', 'দুটো একসাথে বদলায়, তাই কিছু হারায় না।') }) },
    key: () => mcq(b('d = {"tea": 10}. What happens with d["milk"]?', 'd = {"tea": 10}। d["milk"] দিলে কী হবে?'), 'KeyError', ['0', 'None', '10'], b('The key milk is not there. d.get("milk") would give None instead.', 'milk নামে [key] নেই। d.get("milk") দিলে None পাওয়া যেত।')),
    wfunc: () => { const k = int(3, 9), n = int(4, 12); return task(b(`Write a function \`times(n)\` that returns n times ${k}. Then print times(${n}).`, `\`times(n)\` নামে [function] লেখো, যা n আর ${k}-এর গুণফল return করে। তারপর times(${n}) print করো।`), `def times(n):\n    return n * ${k}\n\nprint(times(${n}))`, b('def times(n): and inside it return.', 'def times(n): আর ভেতরে return।'), { must: [{ re: 'def\\s+times\\s*\\(', say: b('Start with def times(n):', 'শুরু করো def times(n): দিয়ে') }, { re: '\\breturn\\b', say: b('The function needs return.', '[function]-এ return লাগবে।') }] }) },
    wmax: () => { const l = Array.from({ length: 5 }, () => int(3, 90)); return task(b('Print the biggest number of the list, without max() and without sorting.', 'max() আর সাজানো ছাড়া [list]-এর সবচেয়ে বড় সংখ্যাটা print করো।'), `n = [${l.join(', ')}]\nbig = n[0]\nfor x in n:\n    if x > big:\n        big = x\nprint(big)`, b('Remember the biggest so far and compare every number with it.', 'এ পর্যন্ত সবচেয়ে বড়টা মনে রেখে প্রতিটার সাথে তুলনা করো।'), { start: `n = [${l.join(', ')}]\n`, must: [LOOP, { re: '^(?![\\s\\S]*(\\bmax\\s*\\(|sort))', say: b('Without max() and without sorting.', 'max() আর sort ছাড়া।') }] }) },
    wcount: () => { const w = one(['banana', 'mississippi', 'programming'] as const), c = w === 'banana' ? 'a' : w === 'mississippi' ? 's' : 'm'; return task(b(`Read a word and print how many times the letter ${c} is in it.`, `একটা শব্দ পড়ো আর তাতে ${c} অক্ষরটা কতবার আছে print করো।`), `w = input()\nc = 0\nfor x in w:\n    if x == "${c}":\n        c = c + 1\nprint(c)`, b(`Walk through the word and count, or use w.count("${c}").`, `শব্দটা ধরে হাঁটো আর গোনো, অথবা w.count("${c}")।`), { stdin: [[w], ['xyz']] }) },
  },
]

const recent: string[] = []
export function nextQuestion(level: number): Question {
  const set = MAKERS[level], fresh = Object.keys(set).filter((k) => !recent.includes(`${level}${k}`))
  // about one in four is a "write the code" question
  const code = fresh.filter((k) => k[0] === 'w' && k !== 'whole' && k !== 'while'), rest = fresh.filter((k) => !code.includes(k))
  const topic = one((Math.random() < 0.26 && code.length) || !rest.length ? code : rest)
  recent.push(`${level}${topic}`); if (recent.length > 6) recent.shift()
  return { level, topic, ...set[topic]() }
}
