"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface CompletionChartProps {
  timeRange: "week" | "month" | "year"
}

export function CompletionChart({ timeRange }: CompletionChartProps) {
  const [data, setData] = useState<Array<{ date: string; completed: number; total: number }>>([])

  useEffect(() => {
    loadCompletionData()
  }, [timeRange])

  const loadCompletionData = async () => {
    const supabase = createClient()
    const days = timeRange === "week" ? 7 : timeRange === "month" ? 30 : 365

    const dateArray = Array.from({ length: days }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (days - 1 - i))
      return date.toISOString().split("T")[0]
    })

    // Get all habit logs
    const startDate = dateArray[0]
    const { data: logs } = await supabase
      .from("habit_logs")
      .select("completed_at, habit_id")
      .gte("completed_at", `${startDate}T00:00:00`)

    // Get total habits count per day
    const { data: habits } = await supabase.from("habits").select("created_at").eq("is_active", true)

    const chartData = dateArray.map((date) => {
      const logsOnDate = logs?.filter((log) => log.completed_at.startsWith(date)) || []
      const uniqueHabits = new Set(logsOnDate.map((log) => log.habit_id))
      const totalHabitsOnDate = habits?.filter((h) => h.created_at.split("T")[0] <= date).length || 0

      return {
        date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        completed: uniqueHabits.size,
        total: totalHabitsOnDate,
      }
    })

    setData(chartData)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Completion Rate</CardTitle>
        <CardDescription>Daily habit completion over time</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            completed: {
              label: "Completed",
              color: "hsl(var(--primary))",
            },
          }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="date" className="text-xs" />
              <YAxis className="text-xs" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="completed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
