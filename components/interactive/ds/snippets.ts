// Beginner code for the Stack and Queue playgrounds.
// Plain arrays and plain functions: no pointers anywhere.
//
// Any line may end with "//@tag" (or "#@tag" in Python). The tag never reaches
// the screen. It links the line to the matching animation step, so the same
// step lights up the right line in every language.

import { WORDS } from './extra'
import { ARRAY_NUMS, SORTED_NUMS, basicSource, isBasic, type Basic } from './basics'
import { DEFAULT_NUMS, isAlgo, sortSource, type Algo } from './sorts'

export type Lang = 'c' | 'cpp' | 'java' | 'python'
export type Style = 'scratch' | 'builtin'
export type Topic = 'stack' | 'queue' | 'circular' | Algo | Basic
export type CodeLine = { text: string; tag?: string }

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' },
]

/* ------------------------------ STACK ------------------------------ */

const STACK_C = `#include <stdio.h>

#define SIZE {{SIZE}}

int stack[SIZE];
int top = -1;              // -1 means empty

void push(int value) {
    if (top == SIZE - 1) {             //@push.check
        printf("Stack Overflow\\n");    //@push.full
        return;
    }
    top++;                             //@push.move
    stack[top] = value;                //@push.store
}

void pop() {
    if (top == -1) {                   //@pop.check
        printf("Stack Underflow\\n");   //@pop.empty
        return;
    }
    printf("Popped: %d\\n", stack[top]);//@pop.read
    top--;                             //@pop.move
}

void peek() {
    if (top == -1) {                   //@peek.check
        printf("Stack is empty\\n");    //@peek.empty
        return;
    }
    printf("Top: %d\\n", stack[top]);   //@peek.read
}

int main() {
    push(10);
    push(20);
    push(30);
    peek();
    pop();
    peek();
    return 0;
}`

const STACK_CPP = `#include <iostream>
using namespace std;

const int SIZE = {{SIZE}};

int stack[SIZE];
int top = -1;              // -1 means empty

void push(int value) {
    if (top == SIZE - 1) {             //@push.check
        cout << "Stack Overflow\\n";    //@push.full
        return;
    }
    top++;                             //@push.move
    stack[top] = value;                //@push.store
}

void pop() {
    if (top == -1) {                   //@pop.check
        cout << "Stack Underflow\\n";   //@pop.empty
        return;
    }
    cout << "Popped: " << stack[top] << "\\n"; //@pop.read
    top--;                             //@pop.move
}

void peek() {
    if (top == -1) {                   //@peek.check
        cout << "Stack is empty\\n";    //@peek.empty
        return;
    }
    cout << "Top: " << stack[top] << "\\n"; //@peek.read
}

int main() {
    push(10);
    push(20);
    push(30);
    peek();
    pop();
    peek();
    return 0;
}`

const STACK_JAVA = `class Main {
    static final int SIZE = {{SIZE}};
    static int[] stack = new int[SIZE];
    static int top = -1;       // -1 means empty

    static void push(int value) {
        if (top == SIZE - 1) {         //@push.check
            System.out.println("Stack Overflow");  //@push.full
            return;
        }
        top++;                         //@push.move
        stack[top] = value;            //@push.store
    }

    static void pop() {
        if (top == -1) {               //@pop.check
            System.out.println("Stack Underflow"); //@pop.empty
            return;
        }
        System.out.println("Popped: " + stack[top]); //@pop.read
        top--;                         //@pop.move
    }

    static void peek() {
        if (top == -1) {               //@peek.check
            System.out.println("Stack is empty");  //@peek.empty
            return;
        }
        System.out.println("Top: " + stack[top]);  //@peek.read
    }

    public static void main(String[] args) {
        push(10);
        push(20);
        push(30);
        peek();
        pop();
        peek();
    }
}`

const STACK_PY = `SIZE = {{SIZE}}
stack = [0] * SIZE
top = -1                   # -1 means empty

def push(value):
    global top
    if top == SIZE - 1:                #@push.check
        print("Stack Overflow")        #@push.full
        return
    top = top + 1                      #@push.move
    stack[top] = value                 #@push.store

def pop():
    global top
    if top == -1:                      #@pop.check
        print("Stack Underflow")       #@pop.empty
        return
    print("Popped:", stack[top])       #@pop.read
    top = top - 1                      #@pop.move

def peek():
    if top == -1:                      #@peek.check
        print("Stack is empty")        #@peek.empty
        return
    print("Top:", stack[top])          #@peek.read

push(10)
push(20)
push(30)
peek()
pop()
peek()`

const STACK_CPP_LIB = `#include <iostream>
#include <stack>
using namespace std;

int main() {
    stack<int> s;

    s.push(10);                        //@push.store
    s.push(20);
    s.push(30);

    if (!s.empty()) {                  //@peek.check
        cout << s.top() << endl;       //@peek.read
    }

    if (!s.empty()) {                  //@pop.check
        s.pop();                       //@pop.move
    }

    return 0;
}`

const STACK_JAVA_LIB = `import java.util.Stack;

class Main {
    public static void main(String[] args) {
        Stack<Integer> s = new Stack<>();

        s.push(10);                    //@push.store
        s.push(20);
        s.push(30);

        if (!s.isEmpty()) {            //@peek.check
            System.out.println(s.peek()); //@peek.read
        }

        if (!s.isEmpty()) {            //@pop.check
            s.pop();                   //@pop.move
        }
    }
}`

const STACK_PY_LIB = `stack = []

stack.append(10)                       #@push.store
stack.append(20)
stack.append(30)

if stack:                              #@peek.check
    print(stack[-1])                   #@peek.read

if stack:                              #@pop.check
    stack.pop()                        #@pop.move`

/* ------------------------------ QUEUE ------------------------------ */

// Linear and circular differ in two places only: the "full" test and how the
// markers step forward. Both come from one template so they cannot drift apart.
type QueueParts = { full: string; rear: string; front: string }

const queueC = (p: QueueParts) => `#include <stdio.h>

#define SIZE {{SIZE}}

int queue[SIZE];
int front = -1;            // -1 means empty
int rear = -1;

void enqueue(int value) {
    if (${p.full}) {  //@enq.check
        printf("Queue Overflow\\n");    //@enq.full
        return;
    }
    if (front == -1) front = 0;        //@enq.first
    ${p.rear}  //@enq.move
    queue[rear] = value;               //@enq.store
}

void dequeue() {
    if (front == -1) {                 //@deq.check
        printf("Queue Underflow\\n");   //@deq.empty
        return;
    }
    printf("Removed: %d\\n", queue[front]); //@deq.read
    if (front == rear) {
        front = -1;                    //@deq.reset
        rear = -1;                     //@deq.reset
    } else {
        ${p.front}  //@deq.move
    }
}

int main() {
    enqueue(10);
    enqueue(20);
    enqueue(30);
    dequeue();
    dequeue();
    return 0;
}`

const queueCpp = (p: QueueParts) => `#include <iostream>
using namespace std;

const int SIZE = {{SIZE}};

int queue[SIZE];
int front = -1;            // -1 means empty
int rear = -1;

void enqueue(int value) {
    if (${p.full}) {  //@enq.check
        cout << "Queue Overflow\\n";    //@enq.full
        return;
    }
    if (front == -1) front = 0;        //@enq.first
    ${p.rear}  //@enq.move
    queue[rear] = value;               //@enq.store
}

void dequeue() {
    if (front == -1) {                 //@deq.check
        cout << "Queue Underflow\\n";   //@deq.empty
        return;
    }
    cout << "Removed: " << queue[front] << "\\n"; //@deq.read
    if (front == rear) {
        front = -1;                    //@deq.reset
        rear = -1;                     //@deq.reset
    } else {
        ${p.front}  //@deq.move
    }
}

int main() {
    enqueue(10);
    enqueue(20);
    enqueue(30);
    dequeue();
    dequeue();
    return 0;
}`

const queueJava = (p: QueueParts) => `class Main {
    static final int SIZE = {{SIZE}};
    static int[] queue = new int[SIZE];
    static int front = -1;     // -1 means empty
    static int rear = -1;

    static void enqueue(int value) {
        if (${p.full}) {  //@enq.check
            System.out.println("Queue Overflow");  //@enq.full
            return;
        }
        if (front == -1) front = 0;    //@enq.first
        ${p.rear}  //@enq.move
        queue[rear] = value;           //@enq.store
    }

    static void dequeue() {
        if (front == -1) {             //@deq.check
            System.out.println("Queue Underflow"); //@deq.empty
            return;
        }
        System.out.println("Removed: " + queue[front]); //@deq.read
        if (front == rear) {
            front = -1;                //@deq.reset
            rear = -1;                 //@deq.reset
        } else {
            ${p.front}  //@deq.move
        }
    }

    public static void main(String[] args) {
        enqueue(10);
        enqueue(20);
        enqueue(30);
        dequeue();
        dequeue();
    }
}`

const queuePy = (p: QueueParts) => `SIZE = {{SIZE}}
queue = [0] * SIZE
front = -1                 # -1 means empty
rear = -1

def enqueue(value):
    global front, rear
    if ${p.full}:  #@enq.check
        print("Queue Overflow")        #@enq.full
        return
    if front == -1:
        front = 0                      #@enq.first
    ${p.rear}  #@enq.move
    queue[rear] = value                #@enq.store

def dequeue():
    global front, rear
    if front == -1:                    #@deq.check
        print("Queue Underflow")       #@deq.empty
        return
    print("Removed:", queue[front])    #@deq.read
    if front == rear:
        front = -1                     #@deq.reset
        rear = -1                      #@deq.reset
    else:
        ${p.front}  #@deq.move

enqueue(10)
enqueue(20)
enqueue(30)
dequeue()
dequeue()`

const LINEAR: QueueParts = { full: 'rear == SIZE - 1', rear: 'rear++;', front: 'front++;' }
const LINEAR_PY: QueueParts = { full: 'rear == SIZE - 1', rear: 'rear = rear + 1', front: 'front = front + 1' }
// front must not be -1 here: with an empty queue, (rear + 1) % SIZE is 0, never -1, so the test is safe
const RING: QueueParts = { full: '(rear + 1) % SIZE == front', rear: 'rear = (rear + 1) % SIZE;', front: 'front = (front + 1) % SIZE;' }
const RING_PY: QueueParts = { full: '(rear + 1) % SIZE == front', rear: 'rear = (rear + 1) % SIZE', front: 'front = (front + 1) % SIZE' }

const QUEUE_CPP_LIB = `#include <iostream>
#include <queue>
using namespace std;

int main() {
    queue<int> q;

    q.push(10);                        //@enq.store
    q.push(20);
    q.push(30);

    if (!q.empty()) {                  //@deq.check
        cout << q.front() << endl;     //@deq.read
        q.pop();                       //@deq.move //@deq.reset
    }

    return 0;
}`

const QUEUE_JAVA_LIB = `import java.util.LinkedList;
import java.util.Queue;

class Main {
    public static void main(String[] args) {
        Queue<Integer> q = new LinkedList<>();

        q.add(10);                     //@enq.store
        q.add(20);
        q.add(30);

        if (!q.isEmpty()) {            //@deq.check
            System.out.println(q.peek()); //@deq.read
            q.remove();                //@deq.move //@deq.reset
        }
    }
}`

const QUEUE_PY_LIB = `from collections import deque

queue = deque()

queue.append(10)                       #@enq.store
queue.append(20)
queue.append(30)

if queue:                              #@deq.check
    print(queue[0])                    #@deq.read
    queue.popleft()                    #@deq.move #@deq.reset`

const SOURCES: Record<Exclude<Topic, Algo | Basic>, Record<Style, Partial<Record<Lang, string>>>> = {
  stack: {
    scratch: { c: STACK_C, cpp: STACK_CPP, java: STACK_JAVA, python: STACK_PY },
    builtin: { cpp: STACK_CPP_LIB, java: STACK_JAVA_LIB, python: STACK_PY_LIB },
  },
  queue: {
    scratch: { c: queueC(LINEAR), cpp: queueCpp(LINEAR), java: queueJava(LINEAR), python: queuePy(LINEAR_PY) },
    builtin: { cpp: QUEUE_CPP_LIB, java: QUEUE_JAVA_LIB, python: QUEUE_PY_LIB },
  },
  circular: {
    scratch: { c: queueC(RING), cpp: queueCpp(RING), java: queueJava(RING), python: queuePy(RING_PY) },
    builtin: { cpp: QUEUE_CPP_LIB, java: QUEUE_JAVA_LIB, python: QUEUE_PY_LIB },
  },
}

const TAG = /\s*(?:\/\/|#)@([\w.]+)/g

/** Lines ready for the code panel. Returns null when a language has no ready-made version (C). */
export function getLines(topic: Topic, style: Style, lang: Lang, size: number, given?: number[], word?: string): CodeLine[] | null {
  const sorting = isAlgo(topic)
  const nums = given ?? (topic === 'array' ? ARRAY_NUMS : isBasic(topic) ? SORTED_NUMS : DEFAULT_NUMS)
  const src = sorting ? sortSource(topic, style, lang) : isBasic(topic) ? basicSource(topic, style, lang) : SOURCES[topic][style][lang]
  if (sorting) size = nums.length
  if (!src) return null
  return src.split('\n').map((raw) => {
    const tags = [...raw.matchAll(TAG)].map((m) => m[1])
    return { text: raw.replace(TAG, '').replace('{{SIZE}}', String(size)).replace('{{WORD}}', word ?? WORDS[size] ?? WORDS[0]).replace('{{ARR}}', nums.join(', ')).replace('{{N}}', String(nums.length)).trimEnd(), tag: tags.join(' ') || undefined }
  })
}

/** The whole program as plain text, for Copy and for the Compiler page. */
export function getProgram(topic: Topic, style: Style, lang: Lang, size = 5, nums?: number[], word?: string): string | null {
  const lines = getLines(topic, style, lang, size, nums, word)
  return lines ? lines.map((l) => l.text).join('\n') + '\n' : null
}
