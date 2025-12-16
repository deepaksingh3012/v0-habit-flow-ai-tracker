"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { DEMO_USER_ID } from "@/lib/constants"
import type { Habit, HabitLog } from "@/lib/types/database"
import { HabitCard } from "./habit-card"
import { Skeleton } from "@/components/ui/skeleton"

export function HabitList() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [todayLogs, setTodayLogs] = useState<HabitLog[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadHabits()
  }, [])

  const loadHabits = async () => {
    const supabase = createClient()
    setIsLoading(true)

    // Get all active habits
    const { data: habitsData } = await supabase
      .from("habits")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    // Get today's logs
    const today = new Date().toISOString().split("T")[0]
    const { data: logsData } = await supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .gte("completed_at", `${today}T00:00:00`)
      .lte("completed_at", `${today}T23:59:59`)

    setHabits(habitsData || [])
    setTodayLogs(logsData || [])
    setIsLoading(false)
  }

  const handleHabitComplete = async (habitId: string, mood?: string, note?: string) => {
    const supabase = createClient()

    const { data, error } = await supabase
      .from("habit_logs")
      .insert({
        habit_id: habitId,
        user_id: DEMO_USER_ID,
        mood,
        note,
      })
      .select()
      .single()

    if (!error && data) {
      setTodayLogs([...todayLogs, data])
    }
  }

  const handleHabitUncomplete = async (habitId: string) => {
    const supabase = createClient()
    const log = todayLogs.find((l) => l.habit_id === habitId)
    if (!log) return

    await supabase.from("habit_logs").delete().eq("id", log.id)

    setTodayLogs(todayLogs.filter((l) => l.id !== log.id))
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 py-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    )
  }

  if (habits.length === 0) {
    return (
      <div className="container mx-auto px-6 py-16 text-center">
        <p className="text-muted-foreground">No habits yet. Create your first habit to get started!</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-8 space-y-4">
      {habits.map((habit) => {
        const isCompleted = todayLogs.some((log) => log.habit_id === habit.id)
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            isCompleted={isCompleted}
            onComplete={handleHabitComplete}
            onUncomplete={handleHabitUncomplete}
          />
        )
      })}
    </div>
  )
}
