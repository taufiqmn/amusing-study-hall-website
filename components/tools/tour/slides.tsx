import type { ReactNode } from 'react'
import type { L } from '@/lib/lang'
import { Ar, Away, B, Bd, Bl, Bx, Co, Dk, Eye, G, Go, Jar, Nd, Net, No, O, Ok, P, Pegs, Pop, Qn, R, Row, Sl, T, Tag, Tb, Tt, V } from './kit'

// The picture guide of every tool: one picture, one short title, one or two easy sentences.
// Simple tools get few pictures, harder ones get more.

export type Slide = { pic: ReactNode; t: L; d: L }
const s = (pic: ReactNode, en: string, bn: string, den: string, dbn: string): Slide => ({ pic, t: { en, bn }, d: { en: den, bn: dbn } })
const NULLbox = ({ x, y }: { x: number; y: number }) => <g><rect x={x - 38} y={y - 22} width="76" height="44" rx="14" fill="#5d5674" /><Tt x={x} y={y + 7} t="NULL" s={18} c="#fff" /></g>

const STACK: Slide[] = [
  s(<><Jar x={320} /><Bx x={320} y={216} t="10" /><Bx x={320} y={150} t="20" c={B} /><Go x={-190} y={-40}><Bx x={320} y={84} t="30" c={T} /></Go><Co x={130} y={225} t="push(30)" /><Pop><Tag x={410} y={84} t="top" /></Pop></>,
    'Push: put it on top', 'Push: সবার উপরে রাখো', 'A stack is a pile, like plates. A new block always goes on the top.', 'Stack হলো থালার গাদার মতো। নতুন ব্লক সবসময় সবার উপরে বসে।'),
  s(<><Jar x={320} /><Bx x={320} y={216} t="10" /><Bx x={320} y={150} t="20" c={B} /><Away x={190} y={-40}><Bx x={320} y={84} t="30" c={T} /></Away><Co x={130} y={225} t="pop()" /></>,
    'Pop: take the top one', 'Pop: উপরেরটা তোলো', 'The block that came last leaves first. This is called LIFO: last in, first out.', 'যে শেষে আসে, সে আগে যায়। একে বলে LIFO: last in, first out।'),
  s(<><Jar x={320} /><Bx x={320} y={216} t="10" /><Bx x={320} y={150} t="20" c={B} /><Bx x={320} y={84} t="30" c={T} /><Ar a={[205, 216]} b={[284, 216]} c={R} draw /><Pop><No x={180} y={216} /></Pop><Eye x={450} y={84} /><Co x={485} y={150} t="peek()" /></>,
    'Only the top can be reached', 'শুধু উপরেরটা ধরা যায়', 'You can never pull a block from the middle. Peek looks at the top block and moves nothing.', 'মাঝখান থেকে ব্লক টানা যায় না। Peek শুধু উপরেরটা দেখে, কিছু নড়ায় না।'),
  s(<><Jar x={180} h={142} /><Bx x={180} y={216} t="10" /><Bx x={180} y={150} t="20" c={B} /><Go y={-30} x={-60}><Bx x={180} y={56} t="30" c={R} /></Go><Tag x={320} y={96} t="overflow" c={R} /><Jar x={460} h={142} /><Tag x={460} y={180} t="empty" c="#5d5674" /><Co x={460} y={60} t="pop()" /><Tag x={566} y={60} t="underflow" c={R} /></>,
    'Full and empty', 'ভরা আর খালি', 'Push on a full stack: overflow. Pop from an empty stack: underflow.', 'ভরা stack-এ push করলে overflow। খালি stack থেকে pop করলে underflow।'),
]
const queue = (ring: boolean): Slide[] => [
  s(<><Row v={['5', '8', null, null]} c={(i) => [V, B][i]} x={300} y={130} /><Go x={190} y={0}><Bx x={338} y={130} t="9" w={60} h={60} c={T} /></Go><Tag x={186} y={62} t="front" /><Pop><Tag x={338} y={62} t="rear" c={P} /></Pop><Co x={530} y={225} t="enqueue(9)" /></>,
    'Join at the back', 'পেছনে দাঁড়াও', 'A queue is a line of people. A new one stands at the back. The back is called rear.', 'Queue হলো মানুষের লাইন। নতুন জন পেছনে দাঁড়ায়। পেছনটার নাম rear।'),
  s(<><Row v={[null, '8', '9', null]} c={(i) => [V, B, T][i]} x={340} y={130} /><Away x={-150}><Bx x={226} y={130} t="5" w={60} h={60} /></Away><Pop><Tag x={302} y={62} t="front" /></Pop><Co x={130} y={225} t="dequeue()" /></>,
    'Leave at the front', 'সামনে থেকে যাও', 'Who came first leaves first. Nobody may jump the line. This is called FIFO.', 'যে আগে এসেছে, সে আগে যায়। লাইন ভাঙা যাবে না। একে বলে FIFO।'),
  ring ? s(<><circle cx="320" cy="140" r="88" fill="none" stroke="#8b6be8" strokeWidth="5" />{[0, 1, 2, 3, 4, 5].map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 3, x = 320 + Math.cos(a) * 88, y = 140 + Math.sin(a) * 88; return <g key={i}>{i > 1 && i < 6 ? <Bx x={x} y={y} t={i} w={46} h={46} s={19} c={B} /> : <g><circle cx={x} cy={y} r="24" fill="#fff" /><Sl x={x} y={y} w={46} /><Tt x={x} y={y + 7} t={i} s={18} c="#2a1d55" /></g>}</g> })}<Ar a={[232, 66]} b={[290, 34]} bend={-14} draw c={P} /><Tag x={180} y={70} t="rear" c={P} /><Co x={520} y={140} t="(5 + 1) % 6 = 0" w={196} /></>,
    'After the last place comes 0', 'শেষ ঘরের পরে আবার 0', 'The line is bent into a ring. From the last place, rear goes back to place 0, so free places are used again.', 'লাইনটা গোল করা। শেষ ঘর থেকে rear আবার 0 নম্বরে যায়, তাই খালি ঘর আবার কাজে লাগে।')
    : s(<><Row v={[null, null, '9', '4']} c={(i) => [V, B, T, G][i]} x={320} y={140} /><Tag x={434} y={72} t="rear" c={P} /><Ar a={[520, 140]} b={[474, 140]} c={R} draw /><Pop><No x={548} y={140} /></Pop><Tag x={244} y={72} t="wasted" c="#5d5674" /></>,
      'Why it wastes places', 'ঘর কেন নষ্ট হয়', 'When rear is at the last place, the queue says full, even with free places at the front. The circular queue fixes this.', 'rear শেষ ঘরে গেলে queue বলে ভরা, সামনে খালি ঘর থাকলেও। Circular queue এটা ঠিক করে।'),
  ...(ring ? [s(<><circle cx="320" cy="140" r="88" fill="none" stroke="#8b6be8" strokeWidth="5" />{[0, 1, 2, 3, 4, 5].map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 3; return <Bx key={i} x={320 + Math.cos(a) * 88} y={140 + Math.sin(a) * 88} t={i} w={46} h={46} s={19} c={B} /> })}<Go x={-60} y={-30}><Bx x={130} y={90} t="7" c={R} /></Go><Tag x={320} y={140} t="full" c={R} /><Tag x={520} y={140} t="overflow" c={R} /></>, 'When is it really full?', 'সত্যি কখন ভরা?', 'Only when every place holds a block. Then a new one has to wait: overflow.', 'শুধু যখন সব ঘরে ব্লক আছে। তখন নতুন জন জায়গা পায় না: overflow।')] : []),
]
const ARRAY: Slide[] = [
  s(<><Row v={['12', '7', '40', '25', '9']} c={(i) => [V, B, T, G, P][i]} y={130} /><Ar a={[168, 40]} b={[168, 92]} draw /><Co x={310} y={42} t="a[0] is 12" w={170} /></>,
    'Counting starts at 0', 'গোনা শুরু 0 থেকে', 'An array is a row of boxes. Every box has a number, its index. The first index is 0, not 1.', 'Array হলো পাশাপাশি বাক্স। প্রতি বাক্সের একটা নম্বর আছে, index। প্রথমটা 0, 1 নয়।'),
  s(<><Row v={['12', '7', null, null, null]} c={(i) => [V, B, T, G, P][i]} y={150} /><Go x={-76} t={-0.3}><Bx x={472} y={150} t="9" w={60} h={60} c={P} /></Go><Go x={-76}><Bx x={396} y={150} t="40" w={60} h={60} c={T} /></Go><Go x={0} y={-105} t={1}><Bx x={320} y={150} t="33" w={60} h={60} c={O} /></Go><Tag x={470} y={46} t="insert 33 at 2" c={O} /></>,
    'Insert: make room first', 'বসানো: আগে জায়গা করো', 'Move the others to the right, starting with the last one. Then the new number has a free box.', 'বাকিগুলো ডানে সরাও, সবার শেষেরটা থেকে শুরু। তারপর নতুন সংখ্যা খালি ঘর পায়।'),
  s(<><Row v={['12', null, null, null, null]} c={V} y={150} /><Away y={-125}><Bx x={244} y={150} t="7" w={60} h={60} c={R} /></Away><Go x={76} t={0.9}><Bx x={244} y={150} t="40" w={60} h={60} c={T} /></Go><Go x={76} t={1.2}><Bx x={320} y={150} t="25" w={60} h={60} c={G} /></Go></>,
    'Delete: close the gap', 'মোছা: ফাঁকা বন্ধ করো', 'After a number leaves, the ones behind it move one step to the left. An array has no holes.', 'একটা সংখ্যা গেলে তার পরেরগুলো এক ঘর বামে আসে। Array-তে ফাঁকা ঘর থাকে না।'),
  s(<><Row v={['?', '?', '?', '?', '?']} c={(i) => (i === 2 ? O : '#7d7596')} y={150} /><Ar a={[168, 70]} b={[320, 70]} draw /><Tag x={400} y={70} t="i" c={O} /></>,
    'Search: one after another', 'খোঁজা: একটার পর একটা', 'The boxes are closed. Open index 0, then 1, then 2, until you find the number or reach the end.', 'বাক্সগুলো বন্ধ। 0, তারপর 1, তারপর 2 নম্বর খোলো, যতক্ষণ না পাও বা শেষ হয়।'),
  s(<><Row v={[null, '7', '40', '25', null]} c={(i) => [V, B, T, G, P][i]} y={150} /><Go x={304}><Bx x={168} y={150} t="9" w={60} h={60} c={P} /></Go><Go x={-304}><Bx x={472} y={150} t="12" w={60} h={60} /></Go><Ar a={[190, 88]} b={[450, 88]} bend={-34} /><Ar a={[450, 88]} b={[190, 88]} bend={34} /></>,
    'Reverse: swap the two ends', 'উল্টানো: দুই মাথা বদলাও', 'Swap the first and the last, then step inwards. Pick any of the five games above the board.', 'প্রথম আর শেষ বদলাও, তারপর ভেতরে এগোও। বোর্ডের উপরে পাঁচটা খেলা আছে, যেকোনোটা নাও।'),
]
const LIST: Slide[] = [
  s(<><Nd x={320} y={140} t="25" c={B} /><Ar a={[230, 60]} b={[296, 104]} /><Tt x={200} y={48} t="data" /><Ar a={[440, 220]} b={[362, 154]} /><Tt x={470} y={248} t="next" /></>,
    'One box, two parts', 'এক বাক্স, দুই ভাগ', 'A node holds a number and an arrow. The arrow, called next, shows where the next box is.', 'একটা node-এ থাকে সংখ্যা আর একটা তীর। তীরের নাম next, সে পরের বাক্স দেখায়।'),
  s(<><Tag x={62} y={140} t="head" />{['12', '45', '7'].map((t, i) => <Nd key={t} x={185 + i * 145} y={140} t={t} c={[V, B, T][i]} />)}<Ar a={[92, 140]} b={[132, 140]} draw /><Ar a={[218, 140]} b={[278, 140]} draw t={0.5} /><Ar a={[363, 140]} b={[423, 140]} draw t={1} /><Ar a={[508, 140]} b={[552, 140]} draw t={1.5} /><NULLbox x={594} y={140} /></>,
    'Link them one by one', 'একটা একটা করে জোড়া দাও', 'head shows the first box. Every box shows the next one. The last box, the tail, shows NULL: the end.', 'head দেখায় প্রথম বাক্স। প্রতিটা দেখায় পরেরটাকে। শেষ বাক্স, মানে tail, দেখায় NULL: শেষ।'),
  s(<><Nd x={150} y={90} t="12" /><Nd x={490} y={90} t="45" c={B} /><Go y={60}><Nd x={320} y={215} t="30" c={O} /></Go><Ar a={[355, 208]} b={[470, 128]} draw c={G} /><Tt x={452} y={190} t="1" s={30} c={G} /><Ar a={[182, 98]} b={[270, 200]} draw t={1} c={P} /><Tt x={196} y={180} t="2" s={30} c={P} /></>,
    'Insert: new arrow first', 'বসানো: আগে নতুনের তীর', '1. The new box points to the rest. 2. Then the old box points to the new one. The other way round, the rest is lost.', '১. নতুন বাক্স বাকিটাকে ধরে। ২. তারপর আগের বাক্স নতুনটাকে দেখায়। উল্টো করলে বাকিটা হারিয়ে যায়।'),
  s(<><Nd x={150} y={160} t="12" /><Nd x={490} y={160} t="45" c={B} /><Away y={150}><Nd x={320} y={160} t="30" c={R} /></Away><Ar a={[182, 144]} b={[472, 122]} bend={-40} draw c={G} /></>,
    'Remove: jump over it', 'বাদ দেওয়া: টপকে যাও', 'Let the box before it point to the box after it. Now nobody shows it, so it is unlinked.', 'আগের বাক্স সোজা পরেরটাকে দেখাক। এখন ওটাকে আর কেউ দেখায় না, মানে সে আলাদা।'),
  s(<><Tag x={62} y={140} t="head" />{['?', '?', '?'].map((t, i) => <Nd key={i} x={185 + i * 145} y={140} t={i ? t : '12'} c={i ? '#7d7596' : O} />)}<Ar a={[92, 140]} b={[132, 140]} /><Ar a={[218, 140]} b={[278, 140]} /><Ar a={[363, 140]} b={[423, 140]} /><Ar a={[185, 60]} b={[475, 60]} bend={-10} c={R} dash /><No x={520} y={60} /></>,
    'Search: only along the arrows', 'খোঁজা: শুধু তীর ধরে', 'There is no index and no jumping. Start at head and open one box after another.', 'এখানে index নেই, লাফও নেই। head থেকে শুরু করে একটার পর একটা বাক্স খোলো।'),
]
const DLL: Slide[] = [
  s(<><Nd x={170} y={140} t="12" /><Nd x={320} y={140} t="30" c={B} /><Nd x={470} y={140} t="45" c={T} /><Ar a={[200, 118]} b={[300, 104]} bend={-14} c={G} draw /><Ar a={[350, 118]} b={[450, 104]} bend={-14} c={G} draw /><Ar a={[440, 176]} b={[340, 176]} bend={-14} c={P} draw t={0.7} /><Ar a={[290, 176]} b={[190, 176]} bend={-14} c={P} draw t={0.7} /><Tag x={250} y={60} t="next" /><Tag x={390} y={226} t="prev" c={P} /></>,
    'Two arrows per box', 'প্রতি বাক্সে দুই তীর', 'next shows the box after it, prev shows the box before it. So you can walk both ways.', 'next দেখায় পরের বাক্স, prev দেখায় আগের বাক্স। তাই দুই দিকেই হাঁটা যায়।'),
  s(<><Nd x={150} y={80} t="12" /><Nd x={490} y={80} t="45" c={B} /><Go y={50}><Nd x={320} y={210} t="30" c={O} /></Go><Ar a={[272, 196]} b={[168, 118]} draw c={P} /><Ar a={[368, 196]} b={[472, 118]} draw c={G} /><Ar a={[124, 114]} b={[264, 226]} bend={18} draw t={1} c={G} /><Ar a={[516, 114]} b={[376, 226]} bend={-18} draw t={1} c={P} /></>,
    'Insert: four arrows', 'বসানো: চার তীর', 'First the two arrows of the new box, then one arrow of each neighbour.', 'আগে নতুন বাক্সের দুই তীর, তারপর দুই প্রতিবেশীর একটা করে।'),
  s(<><Nd x={150} y={160} t="12" /><Nd x={490} y={160} t="45" c={B} /><Away y={150}><Nd x={320} y={160} t="30" c={R} /></Away><Ar a={[176, 122]} b={[464, 122]} bend={-30} draw c={G} /><Ar a={[464, 198]} b={[176, 198]} bend={-14} draw t={0.6} c={P} /></>,
    'Remove: two arrows', 'বাদ দেওয়া: দুই তীর', 'The neighbours now show each other. If A says "my next is B", B must say "my prev is A".', 'দুই প্রতিবেশী এবার একে অন্যকে দেখায়। A বলে "আমার next B", তাহলে B বলবে "আমার prev A"।'),
]
const tree: [number, number, ReactNode][] = [[320, 50, 50], [210, 130, 30], [430, 130, 70], [150, 215, 20], [270, 215, 40], [490, 215, 80]]
const te: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]]
const BST: Slide[] = [
  s(<><Net p={tree} e={te} c={{ 0: O, 1: B, 3: B, 4: B, 2: G, 5: G }} /><Tag x={80} y={130} t="< 50" c={B} /><Tag x={566} y={130} t="> 50" c={G} /></>,
    'Smaller left, bigger right', 'ছোট বামে, বড় ডানে', 'This is true at every ball, not only at the top.', 'এটা প্রতিটা বলের জন্য সত্য, শুধু উপরেরটার জন্য নয়।'),
  s(<><Net p={tree} e={te} c={{ 0: O, 2: O }} /><Go x={-50} y={-165}><Bl x={370} y={215} t={60} c={P} /></Go><path d="M430 130L370 215" stroke={P} strokeWidth="4" strokeDasharray="4 9" /><Tt x={130} y={56} t="60 > 50" /><Tt x={560} y={100} t="60 < 70" /></>,
    'Insert: walk down', 'বসানো: নিচে নামো', 'Compare at each ball and go left or right, until the place is empty. There the new number stays.', 'প্রতি বলে তুলনা করে বামে বা ডানে যাও। যেখানে জায়গা খালি, নতুন সংখ্যা সেখানেই বসে।'),
  s(<><Net p={tree} e={te} c={{ 5: R }} /><Pop><No x={490} y={215} r={27} /></Pop><Tag x={560} y={50} t="leaf" c={R} /></>,
    'Delete a leaf', 'পাতা মোছা', 'A ball without children is simply removed. With one child, the child moves up into its place.', 'সন্তান না থাকলে সোজা মুছে ফেলো। এক সন্তান থাকলে সে উপরে উঠে আসে।'),
  s(<><Net p={tree} e={te} c={{ 0: R, 2: G }} /><Ar a={[410, 100]} b={[356, 62]} draw c={G} /><Tag x={530} y={56} t="next bigger" /></>,
    'Delete with two children', 'দুই সন্তান থাকলে', 'Put the next bigger number there: go right once, then left as far as you can.', 'ঠিক পরের বড় সংখ্যাটা সেখানে বসাও: একবার ডানে, তারপর যত পারো বামে।'),
  s(<><Net p={tree} e={te} c={{ 3: O }} /><Tt x={320} y={270} t="20   30   40   50   70   80" s={22} /></>,
    'Walk: left, me, right', 'হাঁটা: বাম, আমি, ডান', 'Walk like this and the numbers come out sorted. The game also asks for other ways to walk.', 'এভাবে হাঁটলে সংখ্যাগুলো সাজানো হয়ে বের হয়। খেলায় আরও কয়েকভাবে হাঁটতে হবে।'),
]
const heap: [number, number, ReactNode][] = [[320, 50, 90], [210, 130, 70], [430, 130, 60], [150, 215, 30], [270, 215, 40]]
const he: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4]]
const HEAP: Slide[] = [
  s(<><Net p={heap} e={he} c={{ 0: O }} /><Tag x={440} y={50} t="biggest" c={O} /></>,
    'The biggest sits on top', 'সবচেয়ে বড় সবার উপরে', 'A parent is never smaller than its children. Left and right do not matter here.', 'উপরের বল কখনো তার সন্তানের চেয়ে ছোট নয়। এখানে বাম-ডানের হিসাব নেই।'),
  s(<><Net p={[...heap, [370, 215, '']]} e={[...he, [2, 5]]} c={{ 5: '#7d7596' }} /><Away x={60} y={-85}><Bl x={370} y={215} t={95} c={P} /></Away><Away x={-60} y={85}><Bl x={430} y={130} t={60} /></Away></>,
    'Insert: sit last, then climb', 'বসানো: শেষে বসো, তারপর ওঠো', 'The new number takes the last place. While it is bigger than its parent, the two swap.', 'নতুন সংখ্যা শেষ ঘরে বসে। parent-এর চেয়ে বড় হলে দুজন জায়গা বদলায়।'),
  s(<><Net p={[[320, 50, ''], ...heap.slice(1, 4)]} e={[[0, 1], [0, 2], [1, 3]]} c={{ 0: '#7d7596' }} /><Away x={210} y={-10}><Bl x={320} y={50} t={90} c={O} /></Away><Go x={-50} y={165} t={0.9}><Bl x={320} y={50} t={40} c={P} /></Go></>,
    'Remove: take the top', 'তোলা: উপরেরটা নাও', 'The last number jumps to the top. Then it sinks: it swaps with its bigger child until it fits.', 'শেষ সংখ্যাটা উপরে আসে। তারপর নামে: ঠিক জায়গা না পাওয়া পর্যন্ত বড় সন্তানের সাথে বদলায়।'),
]
const HASH: Slide[] = [
  s(<><Bx x={150} y={70} t="38" c={O} /><Co x={330} y={70} t="38 % 7 = 3" w={190} /><Row v={[null, null, null, '', null, null, null]} c="transparent" y={190} w={66} /><Go x={-170} y={-120}><Bx x={320} y={190} t="38" w={50} h={50} s={20} c={O} /></Go></>,
    'One sum finds the box', 'এক হিসাবেই বাক্স', 'Divide by the number of boxes. What is left over is the box. No searching.', 'মোট বাক্স দিয়ে ভাগ করো। যা বাকি থাকে সেটাই বাক্সের নম্বর। খুঁজতে হয় না।'),
  s(<><Row v={[null, null, null, null, null, null, null]} y={190} w={72} /><Bx x={320} y={190} t="38" w={54} h={54} s={20} c={O} /><Go x={-120} y={-50}><Bx x={320} y={128} t="45" w={54} h={54} s={20} c={P} /></Go><Tag x={480} y={90} t="chaining" /></>,
    'Two in one box', 'এক বাক্সে দুজন', '45 also wants box 3. That is a collision. With chaining, both live in the same box.', '45-ও ৩ নম্বর বাক্স চায়। এটাই collision। Chaining-এ দুজনেই একই বাক্সে থাকে।'),
  s(<><Row v={[null, null, null, null, null, null, null]} y={180} w={72} /><Bx x={320} y={180} t="38" w={54} h={54} s={20} c={O} /><Go x={-72}><Bx x={392} y={180} t="45" w={54} h={54} s={20} c={P} /></Go><Ar a={[320, 126]} b={[392, 126]} bend={-22} draw /><Tag x={500} y={76} t="probing" c={P} /></>,
    'Or walk to the next free one', 'বা পরের খালি বাক্সে', 'With probing, 45 walks on to the next free box. After the last box comes box 0.', 'Probing-এ 45 পরের খালি বাক্সে যায়। শেষ বাক্সের পরে 0 নম্বর।'),
]
const bars = (v: number[], y = 236) => v.map((n, i) => <Bx key={i} x={140 + i * 90} y={y - n * 1.6} t={n} w={66} h={n * 3.2} c={[V, B, T, G, P][i]} />)
const SORT: Slide[] = [
  s(<>{bars([12, 24, 36, 48, 60])}<Ok x={590} y={60} /></>,
    'The goal: smallest to biggest', 'লক্ষ্য: ছোট থেকে বড়', 'There are five ways to get there. Look at them one by one, or skip and start.', 'পাঁচভাবে এটা করা যায়। একটা একটা করে দেখো, বা বাদ দিয়ে শুরু করো।'),
  s(<><Go x={90}><Bx x={275} y={150} t="3" c={B} /></Go><Go x={-90}><Bx x={365} y={150} t="8" c={O} /></Go><Bx x={185} y={150} t="5" c="#7d7596" /><Bx x={455} y={150} t="6" c="#7d7596" /><Ar a={[285, 100]} b={[355, 100]} bend={-22} /><Ar a={[355, 200]} b={[285, 200]} bend={-22} /><Tag x={320} y={40} t="bubble" /></>,
    'Bubble: swap neighbours', 'Bubble: পাশাপাশি বদলাও', 'Look at two neighbours. If the left one is bigger, swap them. The biggest floats to the end.', 'পাশাপাশি দুটো দেখো। বামেরটা বড় হলে বদলাও। সবচেয়ে বড়টা শেষে চলে যায়।'),
  s(<><Go x={270}><Bx x={185} y={160} t="2" c={G} /></Go><Go x={-270}><Bx x={455} y={160} t="7" c={O} /></Go><Bx x={275} y={160} t="5" c="#7d7596" /><Bx x={365} y={160} t="9" c="#7d7596" /><Tag x={320} y={46} t="selection" /></>,
    'Selection: find the smallest', 'Selection: সবচেয়ে ছোটটা খোঁজো', 'Look through all that is left, pick the smallest, and swap it to the front.', 'বাকি সবগুলো দেখে সবচেয়ে ছোটটা নাও, আর সামনে এনে বদলাও।'),
  s(<><Bx x={185} y={180} t="3" c={G} /><Go x={-90}><Bx x={365} y={180} t="8" c={G} /></Go><Go x={90} y={-95}><Bx x={275} y={180} t="5" c={O} /></Go><Bx x={455} y={180} t="1" c="#7d7596" /><Tag x={320} y={36} t="insertion" /></>,
    'Insertion: like cards in your hand', 'Insertion: হাতের তাসের মতো', 'Take the next number and slide it into its place among the ones already sorted.', 'পরের সংখ্যাটা নিয়ে সাজানো অংশের ঠিক জায়গায় ঢোকাও।'),
  s(<><Bx x={320} y={90} t="5" c={O} w={74} h={74} /><Tag x={420} y={90} t="pivot" c={O} /><Go x={190} y={-110}><Bx x={130} y={200} t="2" c={B} /></Go><Go x={150} y={-110} t={0.3}><Bx x={205} y={200} t="4" c={B} /></Go><Go x={-150} y={-110} t={0.6}><Bx x={435} y={200} t="9" c={G} /></Go><Go x={-190} y={-110} t={0.9}><Bx x={510} y={200} t="7" c={G} /></Go></>,
    'Quick: split around a pivot', 'Quick: pivot-এর দুই পাশে', 'Smaller ones go left, bigger ones go right. Then do the same on each side.', 'ছোটরা বামে, বড়রা ডানে। তারপর দুই পাশে আবার একই কাজ।'),
  s(<><Go x={-20} y={-125}><Bx x={185} y={200} t="2" c={B} /></Go><Go x={150} y={-125} t={0.4}><Bx x={275} y={200} t="3" c={G} /></Go><Go x={-120} y={-125} t={0.8}><Bx x={365} y={200} t="6" c={B} /></Go><Go x={50} y={-125} t={1.2}><Bx x={455} y={200} t="8" c={G} /></Go><rect x="122" y="38" width="170" height="78" rx="18" fill="none" stroke={B} strokeWidth="3" strokeDasharray="6 8" /><rect x="382" y="38" width="170" height="78" rx="18" fill="none" stroke={G} strokeWidth="3" strokeDasharray="6 8" /></>,
    'Merge: join two sorted rows', 'Merge: দুই সাজানো সারি জোড়া', 'Look only at the first number of each row and take the smaller one, again and again.', 'দুই সারির শুধু প্রথম সংখ্যা দেখো, ছোটটা নাও, বারবার।'),
]
const SEARCH: Slide[] = [
  s(<><Row v={['3', '9', '14', '20', '31', '45', '52']} c={(i) => (i === 3 ? O : V)} y={150} w={74} /><Ar a={[320, 40]} b={[320, 104]} draw /><Co x={470} y={50} t="(0 + 6) / 2 = 3" w={210} /></>,
    'Look in the middle', 'মাঝখানে দেখো', 'Binary search needs sorted numbers. It always opens the middle one first.', 'Binary search-এর জন্য সংখ্যা সাজানো থাকতে হয়। সে সবসময় আগে মাঝেরটা খোলে।'),
  s(<><Row v={['3', '9', '14', '20', '31', '45', '52']} c={(i) => (i < 4 ? '#8d87a0' : G)} y={150} w={74} /><Pop><No x={210} y={150} r={34} /></Pop><Tag x={210} y={60} t="20 < 45" c={R} /></>,
    'Throw one half away', 'অর্ধেক ফেলে দাও', 'We want 45 and the middle is 20: too small. So the whole left half goes. Then look in the middle again.', 'চাই 45, মাঝে 20: ছোট। তাই বাম অর্ধেক পুরো বাদ। তারপর আবার মাঝখানে দেখো।'),
  s(<><Tag x={170} y={70} t="linear" c={B} /><Tt x={170} y={160} t="1000" s={54} /><Tag x={470} y={70} t="binary" /><Tt x={470} y={160} t="10" s={54} /></>,
    'Why it is so quick', 'এত দ্রুত কেন', 'For 1000 numbers, one by one can take 1000 looks. Halving takes about 10.', '1000 সংখ্যায় একটা একটা করে দেখলে 1000 বার লাগতে পারে। অর্ধেক করে গেলে প্রায় 10 বার।'),
]
const HANOI: Slide[] = [
  s(<><Pegs d={[[3, 2, 1], [], []]} /><Ar a={[170, 60]} b={[480, 60]} bend={-20} draw c={G} /></>,
    'Move the tower from A to C', 'টাওয়ার A থেকে C-তে নাও', 'All disks must end on rod C, in the same order. Rod B helps you.', 'সব চাকতি C দণ্ডে যাবে, একই ক্রমে। B দণ্ড তোমার সাহায্যকারী।'),
  s(<><Pegs d={[[3, 2], [], []]} /><Go x={-400} y={76}><Dk x={520} y={208} d={1} /></Go><Pop><Ok x={600} y={60} /></Pop></>,
    'One disk at a time', 'একবারে একটা চাকতি', 'You may only take the top disk of a rod. The ones under it must wait.', 'দণ্ডের সবার উপরের চাকতিটাই শুধু নেওয়া যায়। নিচেরগুলো অপেক্ষা করে।'),
  s(<><Pegs d={[[3], [], [1]]} /><Go x={-400} y={0}><Dk x={520} y={170} d={2} /></Go><Pop><No x={600} y={60} /></Pop></>,
    'Never big on small', 'ছোটর উপর বড় নয়', 'Disk 2 is bigger than disk 1, so it can’t go there. Small on big is fine.', '2 নম্বর চাকতি 1-এর চেয়ে বড়, তাই ওখানে রাখা যাবে না। বড়র উপর ছোট ঠিক আছে।'),
  s(<><Pegs d={[[], [2, 1], []]} /><Go x={-400}><Dk x={520} y={208} d={3} /></Go><Tt x={320} y={44} t="3 → 7     4 → 15     5 → 31" s={23} /></>,
    'The trick, and the fewest moves', 'কৌশল আর সবচেয়ে কম চাল', 'Park the small ones on B, move the biggest to C, then bring the small ones over. 3 disks need at least 7 moves.', 'ছোটগুলো B-তে রাখো, সবচেয়ে বড়টা C-তে নাও, তারপর ছোটগুলো আনো। ৩ চাকতিতে কমপক্ষে 7 চাল লাগে।'),
]
const QUEENS: Slide[] = [
  s(<Bd n={5} q={[[2, 2]]} ray={[2, 2]} ways="straight" />, 'A queen moves straight', 'রানি সোজা যায়', 'Left, right, up and down, as many squares as she likes.', 'বামে, ডানে, উপরে, নিচে, যত ঘর খুশি।'),
  s(<Bd n={5} q={[[2, 2]]} ray={[2, 2]} ways="slant" />, 'And along the diagonals', 'আর কোনাকুনি', 'She also moves slanted, in all four directions. All her ways together are the red lines.', 'সে চার দিকে কোনাকুনিও যায়। তার সব পথ মিলেই লাল দাগ।'),
  s(<Bd n={4} q={[[0, 0], [2, 2]]}><Ar a={[230, 50]} b={[332, 152]} c={R} draw /><Pop><No x={520} y={140} r={34} /></Pop></Bd>, 'This is wrong', 'এটা ভুল', 'The second queen stands on a red line, so the first can take her. No one may stand on another’s line.', 'দ্বিতীয় রানি লাল দাগে দাঁড়িয়ে, তাই প্রথমজন তাকে মারতে পারে। কারও দাগে কেউ দাঁড়াবে না।'),
  s(<Bd n={4} q={[[0, 0]]} ray={[0, 0]}><Go x={230} y={-20}><Qn x={350} y={110} /></Go><Pop><Ok x={520} y={140} r={34} /></Pop></Bd>, 'This is safe', 'এটা নিরাপদ', 'This square has no red line, so the second queen may stand here.', 'এই ঘরে কোনো লাল দাগ নেই, তাই দ্বিতীয় রানি এখানে দাঁড়াতে পারে।'),
  s(<Bd n={4}>{[0, 1, 2, 3].map((i) => <g key={i}><Qn x={110} y={50 + i * 60} s={44} /><Ar a={[142, 50 + i * 60]} b={[190, 50 + i * 60]} draw t={i * 0.25} /></g>)}</Bd>, 'Your job: 4 queens', 'তোমার কাজ: ৪টা রানি', 'Put one queen in every row, so that nobody can take anybody. An 8×8 board needs 8 queens, 16×16 needs 16.', 'প্রতি সারিতে একটা রানি বসাও, যেন কেউ কাউকে মারতে না পারে। 8×8-এ ৮টা, 16×16-এ ১৬টা।'),
  s(<Bd n={4} q={[[0, 0]]}><Away x={270} y={0}><Qn x={350} y={110} /></Away><rect x="196" y="138" width="248" height="64" rx="10" fill="none" stroke={R} strokeWidth="5" /></Bd>, 'Stuck? Go back', 'আটকে গেলে ফিরে যাও', 'If a whole row is red, take the last queen back and try another square. This is backtracking.', 'পুরো সারি লাল হলে শেষ রানিটা তুলে অন্য ঘরে চেষ্টা করো। এটাই backtracking।'),
]
const HUFF: Slide[] = [
  s(<><Tt x={320} y={74} t="B A N A N A" s={40} /><Bl x={210} y={180} t="A 3" c={O} r={40} /><Bl x={320} y={180} t="N 2" c={B} r={34} /><Bl x={420} y={180} t="B 1" c={G} r={28} s={17} /></>,
    'Count the letters', 'অক্ষর গোনো', 'How often does each letter come? A comes three times, so it should get a short code.', 'কোন অক্ষর কয়বার আসে? A আসে তিনবার, তাই তার কোড ছোট হওয়া উচিত।'),
  s(<><Net p={[[320, 80, ''], [240, 200, 'N 2'], [400, 200, 'B 1']]} e={[[0, 1], [0, 2]]} c={{ 0: 'transparent', 1: B, 2: G }} /><Pop><Bl x={320} y={80} t="3" c={P} r={34} /></Pop><Bl x={540} y={200} t="A 3" c={O} r={34} /></>,
    'Join the two smallest', 'সবচেয়ে ছোট দুটো জোড়া দাও', 'Drag one onto the other. The new ball holds the sum. Do it again until one tree is left.', 'একটাকে আরেকটার উপর ছাড়ো। নতুন বলে থাকে যোগফল। একটা গাছ থাকা পর্যন্ত চালাও।'),
  s(<><Net p={[[320, 46, 6], [230, 130, 'A'], [410, 130, 3], [350, 220, 'B'], [470, 220, 'N']]} e={[[0, 1], [0, 2], [2, 3], [2, 4]]} c={{ 0: P, 1: O, 3: G, 4: B }} w={{ 0: '0', 1: '1', 2: '0', 3: '1' }} /><Tt x={90} y={130} t="A = 0" /><Tt x={570} y={130} t="B = 10" /><Tt x={570} y={166} t="N = 11" /></>,
    'Read the code', 'কোড পড়ো', 'Walk down from the top: left is 0, right is 1. A is close to the top, so its code is short.', 'উপর থেকে নামো: বামে 0, ডানে 1। A উপরের কাছে, তাই তার কোড ছোট।'),
]
const gp: [number, number, ReactNode][] = [[130, 140, 'A'], [260, 60, 'B'], [260, 220, 'C'], [410, 60, 'D'], [410, 220, 'E'], [530, 140, 'F']]
const ge: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]]
const GRAPH: Slide[] = [
  s(<Net p={gp} e={ge} w={{ 0: 4, 1: 2, 2: 5, 3: 3, 4: 1, 5: 6 }} />, 'Places and roads', 'জায়গা আর রাস্তা', 'The balls are places, the lines are roads. A number on a road says how long or how expensive it is.', 'বলগুলো জায়গা, দাগগুলো রাস্তা। রাস্তার সংখ্যা বলে সেটা কত লম্বা বা কত দামি।'),
  s(<><Net p={gp} e={ge} c={{ 0: O, 1: G, 2: G, 3: B, 4: B, 5: P }} /><Tag x={320} y={140} t="BFS" /></>, 'BFS: near ones first', 'BFS: আগে কাছেরগুলো', 'Visit all neighbours, then their neighbours, like a wave in water. A queue remembers who is next.', 'আগে সব প্রতিবেশী, তারপর তাদের প্রতিবেশী, পানির ঢেউয়ের মতো। queue মনে রাখে এরপর কে।'),
  s(<><Net p={gp} e={ge} c={{ 0: O }} /><Ar a={[152, 120]} b={[236, 74]} draw c={P} /><Ar a={[290, 60]} b={[380, 60]} draw t={0.5} c={P} /><Ar a={[432, 80]} b={[508, 122]} draw t={1} c={P} /><Tag x={320} y={140} t="DFS" c={P} /></>, 'DFS: deep first', 'DFS: আগে গভীরে', 'Go on and on until there is no new place. Then step back and try another road. A stack remembers the way.', 'নতুন জায়গা না থাকা পর্যন্ত এগোও। তারপর পিছিয়ে অন্য রাস্তা নাও। stack পথ মনে রাখে।'),
  s(<><Bl x={140} y={140} t="1" c={G} r={34} /><Bl x={320} y={70} t="2" r={34} /><Bl x={320} y={210} t="3" r={34} /><Bl x={500} y={140} t="4" r={34} c={B} /><Ar a={[172, 124]} b={[282, 82]} /><Ar a={[172, 156]} b={[282, 198]} /><Ar a={[356, 82]} b={[464, 124]} /><Ar a={[356, 198]} b={[464, 156]} /></>, 'Topological order: who can start?', 'Topological order: কে শুরু করতে পারে?', 'An arrow means "this first". Take a job only when no arrow points at it any more.', 'তীর মানে "এটা আগে"। যার দিকে আর কোনো তীর নেই, শুধু সেই কাজটা নাও।'),
  s(<><Net p={gp.slice(0, 3).concat([[430, 140, 'D']])} e={[[0, 1], [0, 2], [1, 3], [2, 3]]} w={{ 0: 7, 1: 2, 2: 1, 3: 3 }} c={{ 0: O, 2: G, 3: G }} /><Tag x={545} y={140} t="2 + 3 = 5" /></>, 'Dijkstra: the shortest way', 'Dijkstra: সবচেয়ে ছোট পথ', 'Always finish the place with the smallest distance. Then see if the way through it is shorter for its neighbours.', 'সবসময় সবচেয়ে কম দূরত্বের জায়গাটা শেষ করো। তারপর দেখো তার ভেতর দিয়ে গেলে প্রতিবেশীর পথ কমে কি না।'),
  s(<><Net p={gp} e={[[0, 2], [0, 1], [2, 4], [1, 3], [3, 5]]} w={{ 0: 2, 1: 4, 2: 3, 3: 5, 4: 1 }} c={{ 0: G, 1: G, 2: G, 3: G, 4: G, 5: G }} /><path d="M432 204L508 156" stroke={R} strokeWidth="5" strokeDasharray="4 12" /><No x={490} y={200} r={18} /></>, 'Prim and Kruskal: the cheapest net', 'Prim আর Kruskal: সবচেয়ে সস্তা জাল', 'Join all places as cheaply as possible, without a circle. Prim grows one net. Kruskal takes the cheapest road anywhere.', 'সব জায়গা সবচেয়ে কম খরচে জোড়া দাও, গোল পথ ছাড়া। Prim একটা জাল বাড়ায়। Kruskal যেখানেই সস্তা রাস্তা পায় সেটা নেয়।'),
]
const GREEDY: Slide[] = [
  s(<>{[[120, 70, 130, G], [210, 116, 200, '#7d7596'], [290, 162, 120, G], [424, 208, 150, G]].map(([x, y, w, c], i) => <Bx key={i} x={+x + +w / 2} y={+y} w={+w} h={36} t="" c={`${c}`} />)}<path d="M250 40V240" stroke={R} strokeWidth="4" strokeDasharray="6 8" /><path d="M80 240H580" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" /><Ok x={96} y={70} r={16} /><No x={186} y={116} r={16} /></>,
    'Meetings: who ends first?', 'মিটিং: কে আগে শেষ হয়?', 'Take the meeting that ends first. Throw away every meeting that overlaps it. Then do it again.', 'যেটা আগে শেষ হয় সেটা নাও। তার সাথে ধাক্কা লাগলে বাদ দাও। তারপর আবার।'),
  s(<><Tt x={130} y={150} t="৳17 =" s={34} /><Go x={-120} y={-60}><Bl x={270} y={140} t="10" c={O} r={48} s={28} /></Go><Go x={-90} y={-60} t={0.4}><Bl x={385} y={140} t="5" c={B} r={40} s={26} /></Go><Go x={-60} y={-60} t={0.8}><Bl x={480} y={140} t="2" c={G} r={32} s={22} /></Go></>,
    'Coins: the biggest that fits', 'মুদ্রা: যেটা ধরে তার বড়টা', 'Take the biggest coin that is not too much, again and again. You never put a coin back.', 'বেশি হয়ে যায় না এমন সবচেয়ে বড় মুদ্রা নাও, বারবার। একবার নিলে আর ফেরত নয়।'),
]
const DP: Slide[] = [
  s(<><Tb v={[['0', '1', '2', '3', '4', '5'], ['0', '1', '1', '2', '2', '?']]} y={96} w={74} h={52} m={{ '1,5': O }} /><Tt x={320} y={60} t="coins: 1, 2, 5" /></>,
    'Answer small questions first', 'আগে ছোট প্রশ্নের উত্তর', 'The table keeps every answer, so nothing is worked out twice. Fill it from the left.', 'টেবিল সব উত্তর মনে রাখে, তাই কিছুই দুবার হিসাব করতে হয় না। বাম থেকে ভরো।'),
  s(<><Tb v={[['0', '1', '2', '3', '4'], ['0', '1', '1', '2', '?']]} y={120} w={80} h={54} m={{ '1,4': O, '1,3': G, '1,2': G }} /><Ar a={[320, 108]} b={[474, 108]} bend={-34} draw c={G} /><Ar a={[402, 236]} b={[474, 236]} bend={20} draw c={G} /></>,
    'Coins: look back', 'মুদ্রা: পেছনে তাকাও', 'For ৳4: take a 1 and look at 3, or take a 2 and look at 2. The smaller answer + 1 wins.', '৳4-এর জন্য: 1 নিয়ে 3-এর ঘর দেখো, বা 2 নিয়ে 2-এর ঘর দেখো। ছোট উত্তর + 1 জেতে।'),
  s(<><Bx x={150} y={140} t="2 kg ৳9" w={120} h={70} c={P} s={20} /><Ar a={[230, 120]} b={[330, 80]} draw c={G} /><Ar a={[230, 160]} b={[330, 200]} draw c={R} /><Tag x={420} y={78} t="take: + ৳9" /><Tag x={420} y={202} t="leave it" c={R} /></>,
    'Bag: take it or leave it?', 'ব্যাগ: নেবে, না রাখবে?', 'For every thing, compare the two and write the bigger value into the box.', 'প্রতিটা জিনিসে দুটো মিলিয়ে দেখো, বড় দামটা ঘরে লেখো।'),
  s(<><Tb v={[['', 'B', 'O', 'A', 'T'], ['B', '1', '1', '1', '1'], ['A', '1', '1', '2', '2'], ['T', '1', '1', '2', '3']]} y={44} w={70} h={48} m={{ '3,4': O, '2,3': G }} /><Ar a={[402, 176]} b={[432, 196]} c={P} /></>,
    'Two words: what do they share?', 'দুই শব্দ: মিল কোথায়?', 'Same letter: the slanted box + 1. Not the same: the bigger of the box above and the box on the left.', 'অক্ষর এক: কোনাকুনি ঘর + 1। এক নয়: উপর আর বামের ঘরের বড়টা।'),
]
const CHART: Slide[] = [
  s(<><Tt x={170} y={130} t="A + B * C" s={34} /><Ar a={[280, 120]} b={[360, 120]} draw /><Tt x={480} y={130} t="A B C * +" s={34} c={G} /><Tt x={170} y={180} t="infix" s={18} /><Tt x={480} y={180} t="postfix" s={18} /></>,
    'Same sum, new order', 'একই হিসাব, নতুন ক্রম', 'In postfix the sign comes after its numbers. So a computer needs no brackets.', 'Postfix-এ চিহ্ন আসে সংখ্যার পরে। তাই কম্পিউটারের বন্ধনী লাগে না।'),
  s(<><Jar x={320} h={150} /><Bx x={320} y={210} t="+" c={P} /><Go x={-190} y={-80}><Bx x={510} y={90} t="A" c={G} /></Go><Tag x={510} y={40} t="answer" /><Go x={-190} y={-70} t={0.9}><Bx x={320} y={144} t="*" c={O} /></Go></>,
    'Letters go out, signs wait', 'অক্ষর বাইরে, চিহ্ন অপেক্ষায়', 'A letter goes straight to the answer. A sign waits on the stack.', 'অক্ষর সোজা উত্তরে যায়। চিহ্ন stack-এ অপেক্ষা করে।'),
  s(<><Bx x={170} y={90} t="*" c={O} /><Bx x={250} y={90} t="/" c={O} /><Tt x={330} y={98} t=">" s={34} /><Bx x={410} y={90} t="+" c={P} /><Bx x={490} y={90} t="−" c={P} /><Bx x={250} y={200} t="(" c={B} /><Ar a={[290, 200]} b={[360, 200]} draw c={B} /><Bx x={400} y={200} t=")" c={B} /></>,
    'Who is stronger?', 'কার শক্তি বেশি?', 'Before a new sign goes in, pop the signs that are as strong or stronger. A closing bracket pops all, back to its partner.', 'নতুন চিহ্ন ঢোকার আগে সমান বা বেশি শক্তির চিহ্ন pop করো। বন্ধ বন্ধনী তার জোড়া পর্যন্ত সব pop করে।'),
]
const MACHINE: Slide[] = [
  s(<><Tt x={320} y={60} t="6  2  +" s={34} /><Jar x={220} h={140} /><Go y={-110}><Bx x={220} y={210} t="6" /></Go><Go y={-110} t={0.6}><Bx x={220} y={144} t="2" c={B} /></Go></>,
    'Number: push it', 'সংখ্যা: push করো', 'Read from left to right. Every number goes onto the stack.', 'বাম থেকে ডানে পড়ো। প্রতিটা সংখ্যা stack-এ যায়।'),
  s(<><Bx x={150} y={140} t="6" /><Bx x={230} y={140} t="+" c={P} /><Bx x={310} y={140} t="2" c={B} /><Tt x={375} y={148} t="=" s={34} /><Pop><Bx x={440} y={140} t="8" c={G} /></Pop><Tag x={310} y={70} t="popped first" c={B} /></>,
    'Sign: pop two, push one', 'চিহ্ন: দুটো pop, একটা push', 'The one popped first stands on the right side. Push the result. At the end one number is left: the answer.', 'আগে যেটা pop হয় সেটা ডান পাশে বসে। ফল আবার push। শেষে একটাই সংখ্যা থাকে: উত্তর।'),
]
const BIGO: Slide[] = [
  s(<><path d="M90 30V240H570" fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" /><path d="M94 226L560 214" stroke={G} strokeWidth="6" fill="none" /><path d="M94 236L560 110" stroke={B} strokeWidth="6" fill="none" /><path d="M94 238Q300 232 380 40" stroke={R} strokeWidth="6" fill="none" /><Tt x={420} y={56} t="O(n²)" c={R} /><Tt x={520} y={96} t="O(n)" c={B} /><Tt x={510} y={200} t="O(log n)" c={G} /></>,
    'How fast does the work grow?', 'কাজ কত দ্রুত বাড়ে?', 'Right means more input, up means more work. A flat line is good, a steep line is slow.', 'ডানে মানে বেশি ইনপুট, উপরে মানে বেশি কাজ। সমান রেখা ভালো, খাড়া রেখা ধীর।'),
  s(<><Co x={180} y={90} t="for i" /><Tag x={180} y={150} t="O(n)" c={B} /><Co x={450} y={74} t="for i" /><Co x={474} y={128} t="for j" /><Tag x={450} y={190} t="O(n²)" c={R} /></>,
    'Count the loops', 'Loop গোনো', 'One loop: n steps. A loop inside a loop: n times n. Paste your code and see its line.', 'একটা loop: n ধাপ। loop-এর ভেতর loop: n গুণ n। তোমার কোড দাও, তার রেখা দেখো।'),
]
const table = [['name', 'city', 'marks'], ['Rafi', 'Dhaka', '82'], ['Mitu', 'Khulna', '64'], ['Sami', 'Dhaka', '71']]
const SQL: Slide[] = [
  s(<Tb v={table} y={40} w={130} h={50} m={{ '0,0': V, '0,1': V, '0,2': V }} />, 'A table: rows and columns', 'টেবিল: সারি আর কলাম', 'Every row is one student. Every column is one kind of information.', 'প্রতি সারি একজন ছাত্র। প্রতি কলাম এক রকম তথ্য।'),
  s(<><Co x={320} y={40} t="SELECT name FROM students WHERE city = 'Dhaka'" w={590} /><Tb v={table} y={76} w={130} h={48} m={{ '1,0': G, '3,0': G, '1,1': '#a99ad8', '3,1': '#a99ad8' }} /></>, 'Ask a question', 'প্রশ্ন করো', 'FROM: which table. WHERE: which rows. SELECT: which columns. Change a word, run it, and see what changes.', 'FROM: কোন টেবিল। WHERE: কোন সারি। SELECT: কোন কলাম। একটা শব্দ বদলে চালাও, কী বদলায় দেখো।'),
]
const ORDER: Slide[] = [
  s(<>{['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY'].map((t, i) => <Go key={t} x={-40} t={i * 0.25}><Bx x={130 + (i % 3) * 190} y={90 + Math.floor(i / 3) * 105} w={160} h={64} t={`${i + 1}. ${t}`} s={19} c={i === 4 ? O : [V, B, T, G, O, P][i]} /></Go>)}</>, 'The real order', 'আসল ক্রম', 'You write SELECT first, but the database runs it fifth. Press through the steps and count the rows.', 'তুমি SELECT আগে লেখো, কিন্তু ডাটাবেস চালায় পাঁচ নম্বরে। ধাপে ধাপে যাও আর সারি গোনো।'),
  s(<><Tb v={[['82'], ['64'], ['71']]} x={150} y={70} w={90} m={{ '1,0': R }} /><Tag x={150} y={236} t="WHERE" c={B} /><Bx x={440} y={100} w={210} h={54} t="Dhaka: 2" s={20} c={G} /><Bx x={440} y={168} w={210} h={54} t="Khulna: 1" s={20} c={R} /><Tag x={440} y={236} t="HAVING" /></>, 'WHERE or HAVING?', 'WHERE, না HAVING?', 'WHERE throws away single rows. HAVING throws away whole groups.', 'WHERE একটা একটা সারি বাদ দেয়। HAVING পুরো দল বাদ দেয়।'),
]
const GAUSS: Slide[] = [
  s(<><Tt x={150} y={116} t="2x + y = 5" s={26} /><Tt x={150} y={166} t="x + 3y = 10" s={26} /><Ar a={[250, 136]} b={[330, 136]} draw /><Tb v={[['2', '1', '5'], ['1', '3', '10']]} x={460} y={88} w={70} h={52} m={{ '0,2': O, '1,2': O }} /></>, 'From equations to a table', 'সমীকরণ থেকে টেবিল', 'Write only the numbers. One row is one equation, and the last column is the right side.', 'শুধু সংখ্যাগুলো লেখো। এক সারি এক সমীকরণ, শেষ কলাম ডান পাশ।'),
  s(<><Tb v={[['2', '1', '5'], ['0', '2.5', '7.5']]} y={90} w={84} h={56} m={{ '1,0': G }} /><Co x={320} y={46} t="R2 = R2 - 0.5 * R1" w={270} /><Ok x={480} y={174} /></>, 'Make zeros below', 'নিচে শূন্য বানাও', 'Take a multiple of one row away from another. You may also swap rows, or multiply a row by a number that is not 0.', 'এক সারির গুণিতক আরেক সারি থেকে বাদ দাও। সারি অদলবদল বা 0 ছাড়া যেকোনো সংখ্যা দিয়ে গুণও করা যায়।'),
  s(<><Tt x={320} y={90} t="2.5 y = 7.5   →   y = 3" s={26} /><Ar a={[320, 160]} b={[320, 112]} c={G} draw /><Tt x={320} y={200} t="2x + 3 = 5   →   x = 1" s={26} /></>, 'Then go back up', 'তারপর উপরে ফেরো', 'The last row has one unknown. Put its answer into the row above.', 'শেষ সারিতে একটাই অজানা। তার উত্তর উপরের সারিতে বসাও।'),
]
const JORDAN: Slide[] = [
  s(<><Tb v={[['2', '1', '5'], ['0', '2.5', '7.5']]} x={170} y={90} w={70} h={56} /><Ar a={[290, 146]} b={[350, 146]} draw /><Tb v={[['1', '0', '1'], ['0', '1', '3']]} x={470} y={90} w={70} h={56} m={{ '0,0': G, '1,1': G }} /></>, 'Go on until only 1s are left', 'শুধু 1 থাকা পর্যন্ত', 'Make every pivot 1, and make zeros above it as well as below it.', 'প্রতিটা pivot-কে 1 বানাও, আর তার নিচে তো বটেই, উপরেও শূন্য করো।'),
  s(<><Tb v={[['1', '0', '1'], ['0', '1', '3']]} x={230} y={90} w={80} h={56} m={{ '0,2': O, '1,2': O }} /><Tt x={470} y={126} t="x = 1" s={30} /><Tt x={470} y={184} t="y = 3" s={30} /></>, 'Read the answer', 'উত্তর পড়ে নাও', 'The last column is the answer. No going back up is needed.', 'শেষ কলামটাই উত্তর। আর উপরে ফিরে হিসাব করতে হয় না।'),
]
const CRAMER: Slide[] = [
  s(<><Tb v={[['2', '1'], ['1', '3']]} x={220} y={80} w={80} h={60} m={{ '0,0': G, '1,1': G, '0,1': P, '1,0': P }} /><Tt x={460} y={150} t="2×3 − 1×1 = 5" s={26} /></>, 'First D: one diagonal minus the other', 'আগে D: এক কর্ণ বিয়োগ আরেক কর্ণ', 'Multiply along the green diagonal, then take the pink one away.', 'সবুজ কর্ণ বরাবর গুণ করো, তারপর গোলাপিটা বাদ দাও।'),
  s(<><Tb v={[['5', '1'], ['10', '3']]} x={190} y={80} w={80} h={60} m={{ '0,0': O, '1,0': O }} /><Tt x={450} y={124} t="Dx = 15 − 10 = 5" s={24} /><Tt x={450} y={180} t="x = Dx / D = 1" s={24} c={G} /></>, 'Then change one column', 'তারপর এক কলাম বদলাও', 'For x, put the right side into the first column. For y, into the second. If D is 0, there is no single answer.', 'x-এর জন্য ডান পাশ প্রথম কলামে বসাও, y-এর জন্য দ্বিতীয়তে। D যদি 0 হয়, নির্দিষ্ট একটা উত্তর নেই।'),
]
export const SLIDES: Record<string, Slide[]> = {
  stack: STACK, queue: queue(false), 'circular-queue': queue(true), array: ARRAY, 'linked-list': LIST, 'doubly-linked-list': DLL, bst: BST, heap: HEAP, 'hash-table': HASH,
  sorting: SORT, search: SEARCH, hanoi: HANOI, 'n-queens': QUEENS, huffman: HUFF, graph: GRAPH, greedy: GREEDY, dp: DP, 'infix-postfix': CHART, 'postfix-machine': MACHINE, 'big-o': BIGO,
  sql: SQL, 'query-order': ORDER, gaussian: GAUSS, 'gauss-jordan': JORDAN, cramer: CRAMER,
}
