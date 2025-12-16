import type React from "react"
import { SideNav } from "./side-nav"

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <SideNav />
      <main className="flex-1 bg-muted/20">{children}</main>
    </div>
  )
}
