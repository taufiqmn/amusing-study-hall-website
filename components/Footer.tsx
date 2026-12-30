import { WishLink } from '@/components/WishBox'

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--card-border)',
        marginTop: 40,
        padding: '24px 0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
      }}
    >
      <p style={{ fontSize: 14, margin: 0 }}>
        © {new Date().getFullYear()} Amusing Study Hall
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        <WishLink><span style={{ fontSize: 14, color: 'var(--accent)', cursor: 'pointer' }}>Make a wish</span></WishLink>
        <a href="/privacy" style={{ fontSize: 14, color: 'var(--accent)' }}>
          Privacy Policy
        </a>
        <a href="/terms" style={{ fontSize: 14, color: 'var(--accent)' }}>
          Terms
        </a>
        <a href="https://www.youtube.com/@amusingstudyhall" target="_blank" rel="noopener noreferrer" style={{ fontSize: 14, color: 'var(--accent)' }}>
          YouTube
        </a>
      </div>
    </footer>
  )
}