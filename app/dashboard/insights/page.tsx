import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { InsightsDashboard } from "@/components/insights/insights-dashboard"

export default async function InsightsPage() {
  return (
    <DashboardShell>
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold">Insights</h2>
            <p className="text-sm text-muted-foreground">Your habit patterns and progress over time</p>
          </div>
        </div>
      </div>
      <InsightsDashboard />
    </DashboardShell>
  )
}
