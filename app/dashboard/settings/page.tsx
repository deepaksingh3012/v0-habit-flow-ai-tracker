import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { SettingsForm } from "@/components/settings/settings-form"

export default async function SettingsPage() {
  return (
    <DashboardShell>
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold">Settings</h2>
            <p className="text-sm text-muted-foreground">Manage your account and preferences</p>
          </div>
        </div>
      </div>
      <SettingsForm />
    </DashboardShell>
  )
}
