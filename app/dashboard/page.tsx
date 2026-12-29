import GlassPage from '@/components/ui/GlassPage'
import DashboardClient from '@/components/dashboard/DashboardClient'

export const metadata = { title: 'Dashboard — Amusing Study Hall' }

export default function DashboardPage() {
  return (
    <GlassPage>
      <DashboardClient />
    </GlassPage>
  )
}
