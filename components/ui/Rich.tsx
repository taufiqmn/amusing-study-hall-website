import styles from './Rich.module.css'

/** text with `code` in it */
export default function Rich({ children }: { children: string }) {
  return <>{children.split(/(`[^`]+`)/g).map((p, i) => (p.startsWith('`') && p.length > 1 ? <code key={i} className={styles.code}>{p.slice(1, -1)}</code> : p))}</>
}
