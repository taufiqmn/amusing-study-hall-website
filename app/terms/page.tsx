import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service — Amusing Study Hall',
  description: 'The rules for using Amusing Study Hall.',
}

const h2 = { fontSize: 20, fontWeight: 800, margin: '28px 0 8px' }

export default function TermsPage() {
  return (
    <main className="on-sky" style={{ position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto', padding: '32px 20px 64px', lineHeight: 1.7 }}>
      <h1 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 6px' }}>Terms of Service</h1>
      <p>Last updated: 30 December 2026</p>
      <p>Amusing Study Hall is a free learning website made by a student. By using it, you agree to these terms.</p>

      <h2 style={h2}>Your account</h2>
      <p>Give correct details, keep your password safe and tell us if someone else uses your account.</p>

      <h2 style={h2}>Fair use</h2>
      <p>Do not try to break into or overload the site, access other people&apos;s data, or use the code runner for harmful or unlawful programs.</p>

      <h2 style={h2}>Content</h2>
      <p>Lessons and quizzes are for your own learning. Please ask before republishing them.</p>

      <h2 style={h2}>No guarantee</h2>
      <p>The site is provided as it is. Lessons may contain mistakes and the site may sometimes be unavailable. Check important information with your course materials.</p>

      <h2 style={h2}>Changes and closing accounts</h2>
      <p>These terms may be updated on this page. Accounts that break them may be suspended. You can ask for your account to be deleted at any time.</p>

      <h2 style={h2}>Contact</h2>
      <p><a href="mailto:tr325031@gmail.com" style={{ color: 'var(--accent)' }}>tr325031@gmail.com</a>. See also our <a href="/privacy" style={{ color: 'var(--accent)' }}>Privacy Policy</a>.</p>
    </main>
  )
}
