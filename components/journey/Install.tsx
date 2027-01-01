'use client'

import { useState } from 'react'
import Rich from '@/components/ui/Rich'
import { useT, type L } from '@/lib/lang'
import styles from './Journey.module.css'

type Task = { text: L; link?: [string, string] }
const b = (en: string, bn: string): L => ({ en, bn })
// Checked with python.org and code.visualstudio.com in December 2026.
const PYTHON: Record<'win' | 'mac', Task[]> = {
  win: [
    { text: b('Open the Python page and download the Python install manager', 'Python-এর পাতা খুলে Python install manager ডাউনলোড করো'), link: ['https://www.python.org/downloads/', 'python.org/downloads'] },
    { text: b('Open the downloaded file and press Install', 'ডাউনলোড করা ফাইলটা খুলে Install চাপো') },
    { text: b('Open the Start menu, type `Terminal` and open it', 'Start মেনুতে `Terminal` লিখে সেটা খোলো') },
    { text: b('Type `python` and press Enter. The first time, it downloads the newest Python by itself. If it asks a question, answer y', '`python` লিখে Enter চাপো। প্রথমবার সে নিজেই নতুন Python নামিয়ে নেয়। কিছু জিজ্ঞেস করলে y লেখো') },
    { text: b('You see `>>>`. That is Python waiting for you. Type `exit()` to leave', '`>>>` দেখা যাবে। মানে Python তোমার অপেক্ষায়। বের হতে `exit()` লেখো') },
  ],
  mac: [
    { text: b('Open the Python page and press the yellow download button', 'Python-এর পাতা খুলে হলুদ ডাউনলোড বোতামটা চাপো'), link: ['https://www.python.org/downloads/', 'python.org/downloads'] },
    { text: b('Open the file and press Continue until it is installed', 'ফাইলটা খুলে ইনস্টল না হওয়া পর্যন্ত Continue চাপো') },
    { text: b('Open the app called Terminal, type `python3 --version` and press Enter. You see a number', 'Terminal অ্যাপ খুলে `python3 --version` লিখে Enter চাপো। একটা নম্বর দেখা যাবে') },
  ],
}
const EDITOR: Record<'vscode' | 'idle', (os: 'win' | 'mac') => Task[]> = {
  vscode: () => [
    { text: b('Download VS Code and install it', 'VS Code ডাউনলোড করে ইনস্টল করো'), link: ['https://code.visualstudio.com/download', 'code.visualstudio.com'] },
    { text: b('In VS Code, press the four small squares on the left, search for `Python`, and install the one made by Microsoft', 'VS Code-এ বাম পাশের চারটা ছোট চারকোনা চিহ্নে চাপো, `Python` খোঁজো, Microsoft-এর বানানোটা ইনস্টল করো') },
    { text: b('Choose File, New File, then save it as `test.py`', 'File, New File বেছে `test.py` নামে সেভ করো') },
    { text: b('Write `print("ready")` and press the ▷ button at the top right. If you see ready, everything works', '`print("ready")` লিখে উপরে ডান দিকের ▷ বোতাম চাপো। ready দেখলে সব ঠিক আছে') },
  ],
  idle: (os) => [
    { text: os === 'win' ? b('IDLE comes with Python. In the Terminal type `python -m idlelib` and press Enter', 'IDLE Python-এর সাথেই আসে। Terminal-এ `python -m idlelib` লিখে Enter চাপো') : b('IDLE comes with Python. Open Applications, then the Python folder, then IDLE', 'IDLE Python-এর সাথেই আসে। Applications, তারপর Python [folder], তারপর IDLE খোলো') },
    { text: b('Choose File, New File. A white window opens: that is your editor', 'File, New File বেছে নাও। একটা সাদা জানালা খুলবে: সেটাই তোমার [editor]') },
    { text: b('Write `print("ready")`, save it as `test.py` and press F5. If you see ready, everything works', '`print("ready")` লিখে `test.py` নামে সেভ করো, তারপর F5 চাপো। ready দেখলে সব ঠিক আছে') },
  ],
}

// Checked with codeblocks.org and code.visualstudio.com in December 2026.
const C_STEPS: Record<'cb' | 'vscode' | 'mac', Task[]> = {
  cb: [
    { text: b('Open the Code::Blocks page and look for the Microsoft Windows list', 'Code::Blocks-এর পাতা খুলে Microsoft Windows-এর তালিকাটা খোঁজো'), link: ['https://www.codeblocks.org/downloads/binaries/', 'codeblocks.org'] },
    { text: b('Download the file with `mingw-setup.exe` in its name. mingw is the compiler; without it nothing runs', 'নামে `mingw-setup.exe` আছে এমন ফাইলটা নামাও। mingw হলো compiler, ওটা ছাড়া কিছু চলবে না') },
    { text: b('Open the file and press Next until it is finished', 'ফাইলটা খুলে শেষ না হওয়া পর্যন্ত Next চাপো') },
    { text: b('Open Code::Blocks. If it asks about a compiler, choose GNU GCC Compiler', 'Code::Blocks খোলো। compiler জিজ্ঞেস করলে GNU GCC Compiler বেছে নাও') },
    { text: b('Choose File, New, Empty file. Save it as `test.c`', 'File, New, Empty file বেছে নাও। `test.c` নামে সেভ করো') },
    { text: b('Write the Hello program and press `F9`. A black window with your text means everything works', 'Hello প্রোগ্রামটা লিখে `F9` চাপো। কালো জানালায় তোমার লেখা দেখলে সব ঠিক আছে') },
  ],
  vscode: [
    { text: b('Install VS Code, then add the extension named `C/C++` from Microsoft', 'VS Code বসাও, তারপর Microsoft-এর `C/C++` extension যোগ করো'), link: ['https://code.visualstudio.com/docs/cpp/config-mingw', 'code.visualstudio.com'] },
    { text: b('Download MSYS2 and install it. At the end keep "Run MSYS2 now" ticked', 'MSYS2 নামিয়ে বসাও। শেষে "Run MSYS2 now"-এ টিক রেখে দাও'), link: ['https://www.msys2.org/', 'msys2.org'] },
    { text: b('In its window type `pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain`, press Enter twice, then Y', 'ওই জানালায় `pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain` লিখে দুবার Enter চাপো, তারপর Y') },
    { text: b('In the Start menu search "Edit environment variables for your account". Open Path, press New, add `C:\\msys64\\ucrt64\\bin`', 'Start মেনুতে "Edit environment variables for your account" খোঁজো। Path খুলে New চেপে `C:\\msys64\\ucrt64\\bin` যোগ করো') },
    { text: b('Open a new Command Prompt and type `gcc --version`. A version number means it works', 'নতুন Command Prompt খুলে `gcc --version` লেখো। নম্বর দেখলে কাজ হয়েছে') },
    { text: b('In VS Code save a file as `test.c` and press the ▷ button at the top right', 'VS Code-এ `test.c` নামে ফাইল সেভ করে উপরে ডান দিকের ▷ বোতাম চাপো') },
  ],
  mac: [
    { text: b('Open the app called Terminal', 'Terminal অ্যাপটা খোলো') },
    { text: b('Type `xcode-select --install`, press Enter, then press Install in the window', '`xcode-select --install` লিখে Enter চাপো, তারপর জানালায় Install চাপো') },
    { text: b('When it is finished, type `gcc --version`. You see a version', 'শেষ হলে `gcc --version` লেখো। একটা নম্বর দেখা যাবে') },
    { text: b('Save your code as `test.c`. In the Terminal type `gcc test.c -o test` and then `./test`', 'কোড `test.c` নামে সেভ করো। Terminal-এ `gcc test.c -o test`, তারপর `./test` লেখো') },
  ],
}

function Choice<T extends string>({ ask, value, options, onPick }: { ask: string; value: T | null; options: { id: T; label: string; more?: string }[]; onPick: (v: T) => void }) {
  return (
    <fieldset className={styles.choice}><legend>{ask}</legend>
      <div>{options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)}><strong>{o.label}</strong>{o.more && <span>{o.more}</span>}</button>)}</div>
    </fieldset>
  )
}

export function Ticks({ tasks, onAll }: { tasks: Task[]; onAll: (all: boolean) => void }) {
  const t = useT()
  const [on, setOn] = useState<boolean[]>([])
  const flip = (i: number) => { const n = tasks.map((_, k) => (k === i ? !on[k] : !!on[k])); setOn(n); onAll(n.every(Boolean)) }
  return (
    <ol className={styles.ticks}>
      {tasks.map((x, i) => (
        <li key={i} data-on={on[i] || undefined}>
          <button type="button" role="checkbox" aria-checked={!!on[i]} onClick={() => flip(i)}>
            <span className={styles.tick} aria-hidden="true">{on[i] ? <svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg> : i + 1}</span>
            <span><Rich>{t(x.text)}</Rich></span>
          </button>
          {x.link && <a href={x.link[0]} target="_blank" rel="noopener noreferrer">{t({ en: 'Open {x}', bn: '{x} খোলো' }, { x: x.link[1] })}</a>}
        </li>
      ))}
    </ol>
  )
}

export default function Install({ lang = 'python', onReady }: { lang?: 'python' | 'c'; onReady: (ok: boolean) => void }) {
  const t = useT()
  const [have, setHave] = useState<'yes' | 'no' | 'phone' | null>(null)
  const [os, setOs] = useState<'win' | 'mac' | null>(null)
  const [ed, setEd] = useState<'vscode' | 'idle' | null>(null)
  const c = lang === 'c'
  const tasks = c ? (os === 'mac' ? C_STEPS.mac : os && ed ? C_STEPS[ed === 'idle' ? 'cb' : 'vscode'] : null) : os && ed ? [...PYTHON[os], ...EDITOR[ed](os)] : null
  return (
    <div className={styles.install}>
      <Choice ask={t(c ? b('Can you already run C programs?', 'তোমার কম্পিউটারে কি C চলে?') : b('Do you already have Python?', 'তোমার কি আগে থেকেই Python আছে?'))} value={have} onPick={(v) => { setHave(v); onReady(v !== 'no') }}
        options={[{ id: 'no', label: t(b('No, show me how', 'না, দেখিয়ে দাও')) }, { id: 'yes', label: t(b('Yes, skip this', 'আছে, বাদ দাও')) }, { id: 'phone', label: t(b('I only have a phone', 'আমার শুধু ফোন আছে')) }]} />
      {have === 'yes' && <p className={styles.fine}>{t(b('Good. Go on to the next step.', 'ভালো। পরের ধাপে যাও।'))}</p>}
      {have === 'phone' && <p className={styles.fine}>{t(b(`No problem. The editor on this website runs ${c ? 'C' : 'real Python'} code, so you can finish the whole journey here.`, `কোনো সমস্যা নেই। এই ওয়েবসাইটের [editor] ${c ? 'C' : 'সত্যিই Python'} কোড চালায়, তাই পুরো যাত্রা এখানেই শেষ করা যায়।`))}</p>}
      {have === 'no' && <>
        <Choice ask={t(b('Which computer?', 'কোন কম্পিউটার?'))} value={os} onPick={(v) => { setOs(v); onReady(false) }} options={[{ id: 'win', label: 'Windows' }, { id: 'mac', label: 'Mac' }]} />
        {!(c && os === 'mac') && <Choice ask={t(b('Where do you want to write code?', 'কোথায় কোড লিখতে চাও?'))} value={ed} onPick={(v) => { setEd(v); onReady(false) }}
          options={[{ id: 'vscode', label: 'VS Code', more: t(b('Used by professionals', 'পেশাদাররা ব্যবহার করে')) }, c ? { id: 'idle', label: 'Code::Blocks', more: t(b('Easiest for beginners, one download', 'নতুনদের জন্য সবচেয়ে সহজ, একটাই ডাউনলোড')) } : { id: 'idle', label: 'IDLE', more: t(b('Small and simple, no extra download', 'ছোট ও সহজ, আলাদা ডাউনলোড লাগে না')) }]} />}
        {tasks && <Ticks key={`${os}-${ed}`} tasks={tasks} onAll={onReady} />}
      </>}
    </div>
  )
}
