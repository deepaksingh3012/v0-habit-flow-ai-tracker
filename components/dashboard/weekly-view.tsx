"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { HabitLog } from "@/lib/types/database"
import { cn } from "@/lib/utils"

interface WeeklyViewProps {
  habitId: string
}

export function WeeklyView({ habitId }: WeeklyViewProps) {
  const [logs, setLogs] = useState<HabitLog[]>([])

  useEffect(() => {
    loadWeeklyLogs()
  }, [habitId])

  const loadWeeklyLogs = async () => {
    const supabase = createClient()

    // Get logs from the past 7 days
    const today = new Date()
    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(today.getDate() - 6)

    const { data } = await supabase
      .from("habit_logs")
      .select("*")
      .eq("habit_id", habitId)
      .gte("completed_at", sevenDaysAgo.toISOString())
      .lte("completed_at", today.toISOString())

    setLogs(data || [])
  }

  // Generate array of last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date
  })

  return (
    <div className="flex gap-1">
      {last7Days.map((date) => {
        const dateStr = date.toISOString().split("T")[0]
        const hasLog = logs.some((log) => log.completed_at.startsWith(dateStr))
        const dayLabel = date.toLocaleDateString("en-US", { weekday: "short" })[0]

        return (
          <div key={dateStr} className="flex flex-col items-center gap-1">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium",
                hasLog ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
              )}
            >
              {dayLabel}
            </div>
          </div>
        )
      })}
    </div>
  )
}
