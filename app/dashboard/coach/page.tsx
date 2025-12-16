import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { CoachInterface } from "@/components/coach/coach-interface"

export default async function CoachPage() {
  return (
    <DashboardShell>
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold">AI Coach</h2>
            <p className="text-sm text-muted-foreground">Your personal habit coach powered by AI</p>
          </div>
        </div>
      </div>
      <CoachInterface />
    </DashboardShell>
  )
}
