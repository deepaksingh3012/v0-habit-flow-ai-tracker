import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { HabitList } from "@/components/habits/habit-list"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DailyCheckIn } from "@/components/dashboard/daily-checkin"
import { StatsOverview } from "@/components/dashboard/stats-overview"

export default async function DashboardPage() {
  return (
    <DashboardShell>
      <DashboardHeader />
      <div className="container mx-auto px-6 py-6 space-y-6">
        <StatsOverview />
        <DailyCheckIn />
      </div>
      <HabitList />
    </DashboardShell>
  )
}
