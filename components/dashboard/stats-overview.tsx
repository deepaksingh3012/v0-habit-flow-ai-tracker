"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, Flame, Target } from "lucide-react"

export function StatsOverview() {
  const [stats, setStats] = useState({
    totalHabits: 0,
    completedToday: 0,
    longestStreak: 0,
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    const supabase = createClient()

    // Get total active habits
    const { data: habits } = await supabase.from("habits").select("*").eq("is_active", true)

    // Get today's completed habits
    const today = new Date().toISOString().split("T")[0]
    const { data: todayLogs } = await supabase
      .from("habit_logs")
      .select("habit_id")
      .gte("completed_at", `${today}T00:00:00`)
      .lte("completed_at", `${today}T23:59:59`)

    // Get longest streak
    const longestStreak = habits?.reduce((max, habit) => Math.max(max, habit.streak_count), 0) || 0

    setStats({
      totalHabits: habits?.length || 0,
      completedToday: new Set(todayLogs?.map((log) => log.habit_id)).size,
      longestStreak,
    })
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/10 p-2 rounded-lg">
              <Target className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalHabits}</p>
              <p className="text-xs text-muted-foreground">Active Habits</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="bg-green-500/10 p-2 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {stats.completedToday}/{stats.totalHabits}
              </p>
              <p className="text-xs text-muted-foreground">Today</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="bg-orange-500/10 p-2 rounded-lg">
              <Flame className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.longestStreak}</p>
              <p className="text-xs text-muted-foreground">Longest Streak</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
