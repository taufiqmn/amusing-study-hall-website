import type { L } from '@/lib/lang'

// The rules of every tool in easy words: what you want, what is allowed, and what to look at.
// Shown above "Watch and learn", and one press away in "Try it yourself".

export type Rules = { goal: L; rules: L[]; see: L }
const b = (en: string, bn: string): L => ({ en, bn })

export const RULES: Record<string, Rules> = {
  stack: {
    goal: b('Keep things in a pile, and always take back the newest one first.', 'জিনিস একটার উপর একটা রাখো, আর সবসময় সবচেয়ে নতুনটা আগে তোলো।'),
    rules: [b('Push puts a block on the top. Never in the middle, never at the bottom.', '[push] মানে সবার উপরে ব্লক রাখা। মাঝখানে বা নিচে কখনো না।'), b('Pop takes the top block away. The blocks under it must wait.', '[pop] মানে সবার উপরের ব্লক তুলে নেওয়া। নিচেরগুলোকে অপেক্ষা করতে হয়।'), b('Peek only looks at the top block. Nothing moves.', '[peek] শুধু উপরের ব্লকটা দেখে। কিছুই নড়ে না।'), b('Full box and one more push: overflow. Empty box and a pop: underflow.', 'বাক্স ভরা, তবু push: [overflow]। বাক্স খালি, তবু pop: [underflow]।')],
    see: b('Look at the word top. It goes up by 1 with a push and down by 1 with a pop.', 'top লেখাটা দেখো। push করলে ১ বাড়ে, pop করলে ১ কমে।') },
  queue: {
    goal: b('Make a fair line: who comes first leaves first.', 'একটা সোজা লাইন বানাও: যে আগে আসে, সে আগে যায়।'),
    rules: [b('Enqueue adds a block at the back, called rear.', '[enqueue] পেছনে ব্লক যোগ করে। পেছনটার নাম [rear]।'), b('Dequeue takes the block at the front.', '[dequeue] সামনের ব্লক বের করে। সামনেটার নাম [front]।'), b('Nobody may jump the line.', 'লাইন ভেঙে কেউ আগে যেতে পারবে না।'), b('When rear is at the last place, the queue says full, even if places at the front are empty.', 'rear শেষ ঘরে গেলে queue বলে ভরা, সামনে খালি ঘর থাকলেও।')],
    see: b('Front and rear only move forward. The places behind front stay empty and are wasted.', 'front আর rear শুধু সামনে এগোয়। front-এর পেছনের ঘরগুলো খালি পড়ে থাকে, নষ্ট হয়।') },
  'circular-queue': {
    goal: b('The same fair line, bent into a ring, so no place is wasted.', 'সেই একই লাইন, কিন্তু গোল। তাই কোনো ঘর নষ্ট হয় না।'),
    rules: [b('Add at rear, take away at front, as in every queue.', 'যোগ হয় rear-এ, বের হয় front থেকে, সব queue-এর মতো।'), b('After the last place comes place 0 again.', 'শেষ ঘরের পরে আবার 0 নম্বর ঘর।'), b('The sum for the next place is (rear + 1) % size.', 'পরের ঘরের হিসাব: (rear + 1) % size।'), b('It is full only when every place has a block.', 'সব ঘরে ব্লক থাকলে তবেই এটা ভরা।')],
    see: b('Wait for the moment rear goes from the last place to 0. That is the whole trick.', 'rear শেষ ঘর থেকে 0-তে যাওয়ার মুহূর্তটা দেখো। আসল কৌশল ওটাই।') },
  array: {
    goal: b('Keep numbers side by side, with no hole between them.', 'সংখ্যাগুলো পাশাপাশি রাখো, মাঝে কোনো ফাঁকা ঘর নয়।'),
    rules: [b('Every place has a number, its index. The first one is 0.', 'প্রতিটা ঘরের একটা নম্বর আছে, [index]। প্রথমটা 0।'), b('To insert, first move the numbers on the right one step, starting from the last.', 'মাঝে বসাতে হলে আগে ডানের সংখ্যাগুলো এক ঘর সরাও, শেষেরটা থেকে শুরু করে।'), b('To delete, move the numbers after it one step left to close the hole.', 'মুছলে পরের সংখ্যাগুলো এক ঘর বামে এনে ফাঁকা বন্ধ করো।'), b('To read or change one box, its index is enough. No walking.', 'একটা বাক্স পড়তে বা বদলাতে শুধু তার index-ই যথেষ্ট। হাঁটতে হয় না।'), b('The size is fixed. A full array takes no more numbers.', 'মাপ বদলায় না। ভরা array-তে আর সংখ্যা ঢোকে না।')],
    see: b('Count how many numbers must move. Working near the front costs the most.', 'কয়টা সংখ্যা সরতে হয় গোনো। সামনের দিকে কাজ করলে সবচেয়ে বেশি খরচ।') },
  'linked-list': {
    goal: b('Join boxes with arrows. Each box only knows the next one.', 'তীর দিয়ে বাক্স জোড়া দাও। প্রতিটা বাক্স শুধু পরেরটাকে চেনে।'),
    rules: [b('Start at head and follow the arrows. You cannot jump to the middle.', '[head] থেকে শুরু করে তীর ধরে যাও। এক লাফে মাঝখানে যাওয়া যায় না।'), b('New box: first its own arrow, then the arrow of the box before it.', 'নতুন বাক্স: আগে তার নিজের তীর, তারপর আগের বাক্সের তীর।'), b('Change the wrong arrow first and the rest of the list is lost.', 'ভুল তীর আগে বদলালে বাকি list হারিয়ে যায়।'), b('To remove a box, the one before it points past it. To delete a whole list, move head on first, then free the old box.', 'বাক্স বাদ দিতে আগেরটা তাকে টপকে পরেরটাকে দেখায়। পুরো list মুছতে আগে head সরাও, তারপর পুরোনো বাক্স ফেলো।'), b('The last arrow shows NULL: the list ends here.', 'শেষ তীর NULL দেখায়: list এখানেই শেষ।')],
    see: b('The boxes stay where they are. Only arrows change.', 'বাক্স নিজের জায়গায় থাকে। বদলায় শুধু তীর।') },
  'doubly-linked-list': {
    goal: b('Join boxes with two arrows each, so you can walk forward and back.', 'প্রতি বাক্সে দুটো তীর দাও, যাতে সামনে-পেছনে দুই দিকেই হাঁটা যায়।'),
    rules: [b('next shows the box after, prev shows the box before.', 'next দেখায় পরের বাক্স, prev দেখায় আগের বাক্স।'), b('Adding one box means four arrows: two of the new box, two of its neighbours.', 'একটা বাক্স বসাতে চারটা তীর: নতুনের দুটো, দুই প্রতিবেশীর একটা করে।'), b('Taking one out means two arrows: the neighbours now show each other.', 'একটা তুলতে দুটো তীর: দুই প্রতিবেশী এবার একে অন্যকে দেখায়।')],
    see: b('After each change, both neighbours must agree. If A says next is B, then B must say prev is A.', 'প্রতি বদলের পর দুই প্রতিবেশীর কথা মিলতে হবে। A বলে next হলো B, তাহলে B বলবে prev হলো A।') },
  bst: {
    goal: b('Keep numbers in a tree so that you can find any of them quickly.', 'সংখ্যাগুলো [tree]-তে এমনভাবে রাখো, যেন যেকোনোটা তাড়াতাড়ি পাওয়া যায়।'),
    rules: [b('Smaller goes left. Bigger goes right. At every ball.', 'ছোট বামে, বড় ডানে। প্রতিটা বলেই এই নিয়ম।'), b('Insert: start at the top, compare, go down until you find an empty place.', 'বসাতে: উপর থেকে শুরু, তুলনা করো, খালি জায়গা না পাওয়া পর্যন্ত নামো।'), b('Delete with no child: just remove it. One child: the child moves up.', 'সন্তান নেই: সোজা মুছো। এক সন্তান: সে উপরে উঠে আসে।'), b('Delete with two children: put the next bigger number in its place.', 'দুই সন্তান: তার জায়গায় বসাও ঠিক পরের বড় সংখ্যাটা।')],
    see: b('Each compare throws away one whole side. That is why it is quick.', 'প্রতি তুলনায় এক পাশ পুরো বাদ যায়। তাই এটা দ্রুত।') },
  heap: {
    goal: b('Keep the biggest number at the top, ready to take.', 'সবচেয়ে বড় সংখ্যাটা সবসময় উপরে রাখো, যেন চাইলেই নেওয়া যায়।'),
    rules: [b('A parent is never smaller than its children.', '[parent] কখনো তার সন্তানের চেয়ে ছোট নয়।'), b('A new number sits at the end, then climbs while it is bigger than its parent.', 'নতুন সংখ্যা শেষে বসে, তারপর parent-এর চেয়ে বড় হলে উপরে ওঠে।'), b('Take the top away: the last number goes to the top, then sinks.', 'উপরেরটা নিলে শেষের সংখ্যা উপরে যায়, তারপর নিচে নামে।'), b('When it sinks, it changes place with the bigger child.', 'নামার সময় সে বড় সন্তানের সাথে জায়গা বদলায়।')],
    see: b('Only one path of the tree changes. Everyone else stays still.', 'গাছের শুধু একটা পথ বদলায়। বাকি সবাই স্থির।') },
  'hash-table': {
    goal: b('Find the right box with one small sum instead of searching.', 'না খুঁজে, একটা ছোট হিসাবেই ঠিক বাক্সটা বের করো।'),
    rules: [b('Box = number % how many boxes there are. % is what is left after dividing.', 'বাক্স = সংখ্যা % মোট বাক্স। % মানে ভাগশেষ।'), b('Two numbers want the same box: that is a collision.', 'দুটো সংখ্যা একই বাক্স চায়: এটাই [collision]।'), b('Chaining: both stay in the same box, one after the other.', 'Chaining: দুজনেই একই বাক্সে, একটার পর একটা।'), b('Probing: walk to the next free box. After the last box comes box 0.', 'Probing: পরের খালি বাক্সে যাও। শেষ বাক্সের পরে 0 নম্বর।')],
    see: b('First do the sum yourself, then look which box it goes to.', 'আগে নিজে হিসাব করো, তারপর দেখো কোন বাক্সে গেল।') },
  sorting: {
    goal: b('Put the numbers in order, smallest on the left.', 'সংখ্যাগুলো ছোট থেকে বড় সাজাও, সবচেয়ে ছোটটা বামে।'),
    rules: [b('Bubble: look at two neighbours. If the left one is bigger, swap them.', 'Bubble: পাশাপাশি দুটো দেখো। বামেরটা বড় হলে জায়গা বদলাও।'), b('Selection: find the smallest one left, and swap it to the front.', 'Selection: বাকিদের মধ্যে সবচেয়ে ছোটটা খুঁজে সামনে আনো।'), b('Insertion: take the next number and put it in its place among the sorted ones.', 'Insertion: পরের সংখ্যাটা নিয়ে সাজানো অংশে ঠিক জায়গায় বসাও।'), b('Quick: choose a pivot. Smaller go left, bigger go right. Repeat on each side.', 'Quick: একটা [pivot] নাও। ছোটরা বামে, বড়রা ডানে। দুই পাশে আবার করো।'), b('Merge: cut in halves until each has one number, then join them in order.', 'Merge: একটা করে সংখ্যা না হওয়া পর্যন্ত অর্ধেক করো, তারপর সাজিয়ে জোড়া দাও।')],
    see: b('Watch which numbers are already in their final place. That part grows every round.', 'কোন সংখ্যাগুলো শেষ জায়গায় পৌঁছে গেছে দেখো। প্রতি দফায় সেই অংশ বড় হয়।') },
  search: {
    goal: b('Find one number and look at as few as possible.', 'একটা সংখ্যা খুঁজে বের করো, যত কম ঘর দেখে পারো।'),
    rules: [b('Linear search looks at every place from the left, one by one.', 'Linear search বাম থেকে একটা একটা করে সব ঘর দেখে।'), b('Binary search needs sorted numbers.', 'Binary search-এর জন্য সংখ্যা আগে থেকে সাজানো থাকতে হবে।'), b('Always look at the middle: mid = (low + high) / 2, without the fraction.', 'সবসময় মাঝখানে দেখো: mid = (low + high) / 2, ভগ্নাংশ বাদ।'), b('Middle too small: drop the left half. Too big: drop the right half.', 'মাঝেরটা ছোট: বাম অর্ধেক বাদ। বড়: ডান অর্ধেক বাদ।')],
    see: b('Compare the two counters. Then choose more numbers and compare again.', 'দুই গণনা মিলিয়ে দেখো। তারপর সংখ্যা বাড়িয়ে আবার দেখো।') },
  hanoi: {
    goal: b('Move the whole tower from A to C with the fewest moves.', 'পুরো টাওয়ার A থেকে C-তে নাও, সবচেয়ে কম চালে।'),
    rules: [b('Move only one disk at a time.', 'একবারে শুধু একটা চাকতি সরানো যায়।'), b('Only the top disk of a rod can move.', 'দণ্ডের সবার উপরের চাকতিটাই শুধু সরে।'), b('Never put a big disk on a smaller one.', 'ছোট চাকতির উপর বড় চাকতি কখনো নয়।'), b('Rod B is your helper. The fewest moves are 2ⁿ − 1: 3 disks need 7, 4 disks need 15.', 'B দণ্ড তোমার সাহায্যকারী। সবচেয়ে কম চাল 2ⁿ − 1: ৩ চাকতিতে 7, ৪ চাকতিতে 15।')],
    see: b('First everything above the biggest disk goes to B. Then the biggest goes to C. Then the rest follow.', 'আগে সবচেয়ে বড়টার উপরের সব যায় B-তে। তারপর বড়টা যায় C-তে। তারপর বাকিরা তার উপরে।') },
  'n-queens': {
    goal: b('Put one queen in every row, so that no queen can take another.', 'প্রতি সারিতে একটা রানি বসাও, যেন কেউ কাউকে মারতে না পারে।'),
    rules: [b('A queen moves along her row, her column and both diagonals, as far as she likes.', 'রানি তার সারি, কলাম আর দুই কোনাকুনি বরাবর যত দূর খুশি যায়।'), b('Those ways are the red lines. No other queen may stand on them.', 'ওই পথগুলোই লাল দাগ। সেখানে আর কোনো রানি দাঁড়াতে পারবে না।'), b('4×4 needs 4 queens, 8×8 needs 8, 16×16 needs 16.', '4×4-এ ৪টা রানি, 8×8-এ ৮টা, 16×16-এ ১৬টা।'), b('No white square left in a row? Go back, move the last queen, try again.', 'কোনো সারিতে নিরাপদ ঘর নেই? ফিরে যাও, আগের রানি সরাও, আবার চেষ্টা করো।')],
    see: b('Each new queen draws new red lines. The computer goes back when a whole row is red. That is backtracking.', 'প্রতি নতুন রানি নতুন লাল দাগ টানে। পুরো সারি লাল হলে কম্পিউটার ফিরে যায়। এটাই [backtracking]।') },
  huffman: {
    goal: b('Give every letter a code of 0 and 1, so the whole word becomes as short as possible.', 'প্রতি অক্ষরকে 0 আর 1 দিয়ে কোড দাও, যেন পুরো শব্দটা সবচেয়ে ছোট হয়।'),
    rules: [b('Count how often each letter comes.', 'কোন অক্ষর কয়বার আছে গোনো।'), b('Join the two smallest counts. The new ball holds their sum.', 'সবচেয়ে ছোট দুটো জোড়া দাও। নতুন বলে থাকে তাদের যোগফল।'), b('Do it again until only one tree is left.', 'একটাই গাছ থাকা পর্যন্ত আবার করো।'), b('Walk down from the top: left is 0, right is 1. That way is the code.', 'উপর থেকে নামো: বামে 0, ডানে 1। এই পথটাই কোড।')],
    see: b('Letters that come often stay near the top, so their codes are short.', 'যে অক্ষর বেশি আসে সে উপরের দিকে থাকে, তাই তার কোড ছোট।') },
  graph: {
    goal: b('Places joined by roads. Each method walks over them in its own way.', 'জায়গাগুলো রাস্তা দিয়ে জোড়া। একেক পদ্ধতি একেকভাবে হাঁটে।'),
    rules: [b('BFS: visit all near places first, then the far ones. It uses a queue.', 'BFS: আগে কাছের সব জায়গা, তারপর দূরের। queue ব্যবহার করে।'), b('DFS: go as deep as you can, then come back. It uses a stack.', 'DFS: যত ভেতরে যাওয়া যায় যাও, তারপর ফিরে এসো। stack ব্যবহার করে।'), b('Topological order: a job may start only when no arrow points at it.', 'Topological order: যে কাজের দিকে কোনো তীর নেই, শুধু সেটাই শুরু করা যায়।'), b('Dijkstra: always finish the place with the smallest distance so far.', 'Dijkstra: এখন পর্যন্ত যার দূরত্ব সবচেয়ে কম, তাকেই আগে শেষ করো।'), b('Prim: grow one net with the cheapest road that reaches a new place.', 'Prim: একটাই জাল বাড়াও, নতুন জায়গায় যাওয়ার সবচেয়ে সস্তা রাস্তা দিয়ে।'), b('Kruskal: take the cheapest road anywhere, but never close a circle.', 'Kruskal: যেখানেই হোক সবচেয়ে সস্তা রাস্তা নাও, কিন্তু গোল পথ বানাবে না।')],
    see: b('Coloured places are done. Ask yourself which one comes next before it moves.', 'রঙিন জায়গাগুলো শেষ। পরেরটা কে হবে, আগে নিজে ভেবে দেখো।') },
  greedy: {
    goal: b('Take the best choice right now, and never change your mind.', 'এই মুহূর্তের সেরাটা নাও, পরে আর মত বদলাবে না।'),
    rules: [b('Meetings: take the one that ends first. Skip every one that overlaps it.', 'মিটিং: যেটা আগে শেষ হয় সেটা নাও। তার সাথে ধাক্কা লাগলে বাদ দাও।'), b('Coins: take the biggest coin that still fits.', 'মুদ্রা: যেটা ধরে তার মধ্যে সবচেয়ে বড়টা নাও।'), b('You may not put a choice back.', 'একবার নিলে আর ফেরত দেওয়া যাবে না।')],
    see: b('For meetings this always wins. For some coins it does not. Look for that case.', 'মিটিংয়ে এটা সবসময় জেতে। কিছু মুদ্রায় জেতে না। সেই ঘটনাটা খুঁজে দেখো।') },
  dp: {
    goal: b('Solve the small questions first, write the answers in a table, and use them again.', 'আগে ছোট প্রশ্নের উত্তর বের করো, টেবিলে লিখে রাখো, পরে কাজে লাগাও।'),
    rules: [b('Fill the table in order. Every box uses boxes that are already full.', 'টেবিল ক্রম ধরে ভরো। প্রতি ঘর আগের ভরা ঘর থেকে উত্তর নেয়।'), b('Coins: try each coin and look at what is left. Fewest coins wins.', 'মুদ্রা: প্রতিটা মুদ্রা নিয়ে দেখো কত বাকি থাকে। সবচেয়ে কম মুদ্রা জেতে।'), b('Bag: leave the thing, or take it and add its value. The bigger one wins.', 'ব্যাগ: জিনিসটা রাখো না, বা রেখে দাম যোগ করো। যেটা বড় সেটা জেতে।'), b('Two words: same letter, take the slanted box + 1. Else take the bigger of up and left.', 'দুই শব্দ: অক্ষর একই হলে কোনাকুনি ঘর + 1। না হলে উপর আর বামের মধ্যে বড়টা।')],
    see: b('Look at the marked boxes. The new answer is made from only those.', 'দাগ দেওয়া ঘরগুলো দেখো। নতুন উত্তর শুধু ওগুলো থেকেই আসে।') },
  'infix-postfix': {
    goal: b('Write A + B * C in a form with no brackets: A B C * +.', 'A + B * C কে বন্ধনী ছাড়া লেখো: A B C * +।'),
    rules: [b('Read from left to right, one piece at a time.', 'বাম থেকে ডানে, একটা একটা করে পড়ো।'), b('A letter goes straight to the answer.', 'অক্ষর হলে সোজা উত্তরে।'), b('A sign waits on the stack. First pop the signs that are as strong or stronger.', 'চিহ্ন হলে stack-এ। তার আগে সমান বা বেশি শক্তির চিহ্ন pop করো।'), b('( goes on the stack. ) pops everything back to its (.', '( stack-এ যায়। ) এলে তার ( পর্যন্ত সব pop।'), b('At the end, pop all that is left.', 'শেষে যা বাকি, সব pop।')],
    see: b('* and / are stronger than + and −. The stack remembers signs until their turn comes.', '* আর / বেশি শক্তির, + আর − কম। পালা না আসা পর্যন্ত stack চিহ্ন মনে রাখে।') },
  'postfix-machine': {
    goal: b('Work with postfix the way you write it in an exam, one row per step.', 'পরীক্ষার খাতার মতো করে postfix-এর কাজ করো, প্রতি ধাপে এক সারি।'),
    rules: [b('Number: push it on the stack.', 'সংখ্যা: stack-এ push করো।'), b('Sign: pop two numbers, work it out, push the answer.', 'চিহ্ন: দুটো সংখ্যা pop, হিসাব করো, উত্তর push।'), b('The first one you pop stands on the right side of the sign.', 'আগে যেটা pop হয়, সেটা চিহ্নের ডান পাশে বসে।'), b('One number is left at the end. That is the answer.', 'শেষে একটাই সংখ্যা থাকে। সেটাই উত্তর।')],
    see: b('Follow the stack column. Every row changes it by one step.', 'stack কলামটা দেখো। প্রতি সারিতে সেটা এক ধাপ বদলায়।') },
  'big-o': {
    goal: b('Find out how much slower a program gets when the input grows.', 'ইনপুট বাড়লে প্রোগ্রাম কতটা ধীর হয়, সেটা বের করো।'),
    rules: [b('One loop over n things: O(n).', 'n টা জিনিসে একটা loop: O(n)।'), b('A loop inside a loop: O(n²).', 'loop-এর ভেতর loop: O(n²)।'), b('Cutting the work in half each time: O(log n).', 'প্রতিবার কাজ অর্ধেক হলে: O(log n)।'), b('Only the biggest part counts. O(n² + n) is written O(n²).', 'শুধু সবচেয়ে বড় অংশটা ধরা হয়। O(n² + n) লেখা হয় O(n²)।')],
    see: b('Double n in your head. O(n) needs twice the work, O(n²) needs four times.', 'মনে মনে n দ্বিগুণ করো। O(n)-এ কাজ দ্বিগুণ, O(n²)-এ চার গুণ।') },
  sql: {
    goal: b('Ask a question to a table and get rows back.', 'টেবিলকে প্রশ্ন করো, উত্তরে সারি পাও।'),
    rules: [b('SELECT says which columns. FROM says which table.', 'SELECT বলে কোন কলাম। FROM বলে কোন টেবিল।'), b('WHERE keeps only the rows you want.', 'WHERE শুধু দরকারি সারিগুলো রাখে।'), b("Text stands in single quotes: 'Dhaka'.", "লেখা থাকে একক উদ্ধৃতিতে: 'Dhaka'।"), b('Everything stays in your browser. You can break nothing.', 'সব তোমার ব্রাউজারেই থাকে। কিছু নষ্ট হবে না।')],
    see: b('Change one word of an example, run it, and see which rows changed.', 'উদাহরণের একটা শব্দ বদলাও, চালাও, আর দেখো কোন সারি বদলাল।') },
  'query-order': {
    goal: b('See in which order the database really works.', 'ডাটাবেস আসলে কোন ক্রমে কাজ করে, সেটা দেখো।'),
    rules: [b('You write SELECT first, but it runs late.', 'SELECT আগে লেখো, কিন্তু সে চলে পরে।'), b('The real order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.', 'আসল ক্রম: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY।'), b('WHERE checks single rows. HAVING checks groups.', 'WHERE একটা একটা সারি দেখে। HAVING দেখে দল।')],
    see: b('Count the rows after each step. You see who throws rows away.', 'প্রতি ধাপের পরে সারি গোনো। কে সারি বাদ দিচ্ছে বুঝে যাবে।') },
  gaussian: {
    goal: b('Make zeros under the diagonal, then find the unknowns from the bottom up.', 'কর্ণের নিচে সব শূন্য করো, তারপর নিচ থেকে উপরে অজানাগুলো বের করো।'),
    rules: [b('You may swap two rows.', 'দুটো সারি অদলবদল করা যায়।'), b('You may multiply a row by a number that is not 0.', 'একটা সারিকে 0 ছাড়া যেকোনো সংখ্যা দিয়ে গুণ করা যায়।'), b('You may add a multiple of one row to another row.', 'এক সারির গুণিতক আরেক সারিতে যোগ করা যায়।'), b('What you do to the left side, do to the right side too.', 'বাম পাশে যা করবে, ডান পাশেও তাই করবে।')],
    see: b('Zeros grow column by column from the left. The last row then has one unknown.', 'বাম থেকে কলাম ধরে শূন্য বাড়ে। শেষ সারিতে তখন একটাই অজানা থাকে।') },
  'gauss-jordan': {
    goal: b('Go on until only 1s stand on the diagonal. Then you can read the answer.', 'কর্ণে শুধু 1 থাকা পর্যন্ত চালাও। তখন উত্তর সোজা পড়া যায়।'),
    rules: [b('The same three row moves as in Gaussian elimination.', 'Gaussian elimination-এর সেই তিনটা চালই।'), b('Make each pivot 1.', 'প্রতিটা [pivot]-কে 1 বানাও।'), b('Make zeros above the pivot too, not only below it.', 'শুধু নিচে নয়, pivot-এর উপরেও শূন্য করো।')],
    see: b('At the end the last column is the answer. No more working back.', 'শেষে ডানের কলামটাই উত্তর। আর পেছনে হিসাব লাগে না।') },
  cramer: {
    goal: b('Find each unknown by dividing two determinants.', 'দুটো [determinant] ভাগ করে প্রতিটা অজানা বের করো।'),
    rules: [b('D is the determinant of the numbers on the left side.', 'D হলো বাম পাশের সংখ্যাগুলোর determinant।'), b('For x, put the right side in the first column. For y, in the second.', 'x-এর জন্য প্রথম কলামে ডান পাশ বসাও। y-এর জন্য দ্বিতীয় কলামে।'), b('x = Dx / D and y = Dy / D.', 'x = Dx / D আর y = Dy / D।'), b('If D is 0, this rule cannot give one answer.', 'D যদি 0 হয়, এই নিয়মে একটা নির্দিষ্ট উত্তর পাওয়া যায় না।')],
    see: b('Only one column changes each time. All the others stay.', 'প্রতিবার শুধু একটা কলাম বদলায়। বাকিগুলো একই থাকে।') },
}
