"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Habit } from "@/lib/types/database"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Flame } from "lucide-react"

export function StreakAnalysis() {
  const [habits, setHabits] = useState<Habit[]>([])

  useEffect(() => {
    loadHabits()
  }, [])

  const loadHabits = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("habits")
      .select("*")
      .eq("is_active", true)
      .order("streak_count", { ascending: false })

    setHabits(data || [])
  }

  const topStreak = habits[0]
  const totalActiveStreaks = habits.filter((h) => h.streak_count > 0).length
  const averageStreak =
    habits.length > 0 ? Math.round(habits.reduce((sum, h) => sum + h.streak_count, 0) / habits.length) : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Streak Analysis</CardTitle>
        <CardDescription>Your consistency patterns</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {topStreak && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Longest current streak</p>
            <div className="flex items-center gap-3">
              <div className="bg-orange-500/10 p-3 rounded-lg">
                <Flame className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{topStreak.streak_count} days</p>
                <p className="text-sm text-muted-foreground">{topStreak.title}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div>
            <p className="text-sm text-muted-foreground">Active streaks</p>
            <p className="text-2xl font-bold">{totalActiveStreaks}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Average streak</p>
            <p className="text-2xl font-bold">{averageStreak} days</p>
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t">
          <p className="text-sm font-medium">All habits</p>
          <div className="space-y-2">
            {habits.slice(0, 5).map((habit) => (
              <div key={habit.id} className="flex items-center justify-between">
                <span className="text-sm">{habit.title}</span>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Flame className="h-3 w-3 text-orange-600" />
                  <span>{habit.streak_count} days</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
