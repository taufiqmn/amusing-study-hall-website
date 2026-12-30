// Small colour painter for C, C++, Java and Python code lines.
import styles from './highlight.module.css'

const KEYWORDS = new Set('int void if else return const using namespace class static final public private protected new import from def global not and or in is include define for while do switch case default break continue float double char boolean bool long short struct typedef sizeof extends implements interface abstract super this try except catch finally raise throw throws with as lambda match None True False null true false self elif pass yield String'.split(' '))
const TOKEN = /(\/\*.*?\*\/|\/\/.*$|#(?!include|define).*$|f?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g

export function paint(text: string) {
  return text.split(TOKEN).map((part, i) => {
    if (!part) return null
    let cls = ''
    if (/^(\/\/|\/\*|#(?!include|define))/.test(part)) cls = styles.comment
    else if (/^f?["']/.test(part)) cls = styles.string
    else if (/^\d/.test(part)) cls = styles.number
    else if (KEYWORDS.has(part)) cls = styles.keyword
    return cls ? <span key={i} className={cls}>{part}</span> : part
  })
}
