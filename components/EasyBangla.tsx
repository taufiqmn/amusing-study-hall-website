'use client'

import Link from 'next/link'
import { useLang } from '@/lib/lang'
import { EASY } from '@/lib/titles'

/** the main points in easy Bangla, for lessons whose full text is only in English */
export default function EasyBangla({ title }: { title: string }) {
  const e = EASY[title?.trim()]
  if (useLang() !== 'bn' || !e) return null
  return (
    <section style={{ padding: '18px 20px', marginBottom: 20, borderRadius: 18, background: 'color-mix(in srgb, var(--accent) 9%, transparent)', fontSize: 17, lineHeight: 1.7 }}>
      <h2 style={{ fontSize: 20, fontWeight: 750, margin: '0 0 4px' }}>সহজ বাংলায় মূল কথা</h2>
      <p style={{ margin: '0 0 8px' }}>{e.line}</p>
      <ul style={{ margin: 0, paddingLeft: 22, listStyle: 'disc', display: 'grid', gap: 6 }}>{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
      <p style={{ margin: '12px 0 0', fontSize: 15.5 }}>নিচের পুরো নোট ইংরেজিতে।{e.tool && <> হাতে-কলমে দেখতে চাও? <Link href={`/tools?tool=${e.tool}`} style={{ color: 'var(--lg-ink)', fontWeight: 700, textDecoration: 'underline' }}>টুলটা খোলো</Link>।</>}</p>
    </section>)
}
