import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { HabitManagement } from "@/components/habits/habit-management"

export default async function HabitsPage() {
  return (
    <DashboardShell>
      <HabitManagement />
    </DashboardShell>
  )
}
