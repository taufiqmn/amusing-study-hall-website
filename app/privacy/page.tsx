import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy — Amusing Study Hall',
  description: 'What Amusing Study Hall collects, why, and how to have it deleted.',
}

const h2 = { fontSize: 20, fontWeight: 800, margin: '28px 0 8px' }

export default function PrivacyPage() {
  return (
    <main className="on-sky" style={{ position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto', padding: '32px 20px 64px', lineHeight: 1.7 }}>
      <h1 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 6px' }}>Privacy Policy</h1>
      <p>Last updated: 30 December 2026</p>
      <p>Amusing Study Hall is a free learning website made by a student. This page explains what it collects and why.</p>

      <h2 style={h2}>What we collect</h2>
      <ul style={{ listStyle: 'disc', paddingLeft: 22 }}>
        <li>Account details: your name, email address and study level, plus anything you choose to add to your profile, such as a mobile number or your goal.</li>
        <li>If you use Continue with Google: your name, email address and profile picture from your Google account. We never see your Google password and we do not access your Gmail, Drive or contacts.</li>
        <li>Wishes and feedback you send: your message, the page you sent it from, your account if you are logged in, and a contact only if you add one.</li>
        <li>The Python journey, the tools and the practice game: which steps you finished, how many tries you needed and your scores. If you choose a nickname for the leaderboard, everybody can see the nickname and your best score. You can take it off again after any game.</li>
        <li>Learning activity: lesson progress, quiz and challenge results, and time spent on lessons.</li>
      </ul>

      <h2 style={h2}>How we use it</h2>
      <p>Only to sign you in, save your progress and show you your dashboard. We do not sell your data or use it for advertising.</p>

      <h2 style={h2}>Services that help run the site</h2>
      <ul style={{ listStyle: 'disc', paddingLeft: 22 }}>
        <li>Supabase stores accounts and learning data.</li>
        <li>Vercel hosts the website.</li>
        <li>Code you run is sent to Wandbox to be compiled, so do not put personal information in it.</li>
        <li>Embedded YouTube videos and files from content delivery networks are loaded from those providers.</li>
      </ul>

      <h2 style={h2}>Storage in your browser</h2>
      <p>Your browser keeps your login session, theme, music choice, site language, finished steps and best scores, chosen programming language and code you are working on.</p>

      <h2 style={h2}>Deleting your data</h2>
      <p>Email <a href="mailto:tr325031@gmail.com" style={{ color: 'var(--accent)' }}>tr325031@gmail.com</a> from your account address to see, correct or delete your data.</p>
    </main>
  )
}
