"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Smile, Meh, Frown, SparklesIcon } from "lucide-react"

interface MoodTrendsProps {
  timeRange: "week" | "month" | "year"
}

export function MoodTrends({ timeRange }: MoodTrendsProps) {
  const [moodData, setMoodData] = useState<Record<string, number>>({})

  useEffect(() => {
    loadMoodData()
  }, [timeRange])

  const loadMoodData = async () => {
    const supabase = createClient()
    const days = timeRange === "week" ? 7 : timeRange === "month" ? 30 : 365
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const { data } = await supabase
      .from("habit_logs")
      .select("mood")
      .gte("completed_at", startDate.toISOString())
      .not("mood", "is", null)

    const moodCounts: Record<string, number> = {
      great: 0,
      good: 0,
      okay: 0,
      struggling: 0,
    }

    data?.forEach((log) => {
      if (log.mood) {
        moodCounts[log.mood] = (moodCounts[log.mood] || 0) + 1
      }
    })

    setMoodData(moodCounts)
  }

  const total = Object.values(moodData).reduce((sum, count) => sum + count, 0)

  const moodItems = [
    { value: "great", label: "Great", icon: SparklesIcon, color: "text-green-600", bg: "bg-green-500/10" },
    { value: "good", label: "Good", icon: Smile, color: "text-blue-600", bg: "bg-blue-500/10" },
    { value: "okay", label: "Okay", icon: Meh, color: "text-yellow-600", bg: "bg-yellow-500/10" },
    { value: "struggling", label: "Struggling", icon: Frown, color: "text-orange-600", bg: "bg-orange-500/10" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mood Trends</CardTitle>
        <CardDescription>How you felt while completing habits</CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No mood data yet. Track your feelings when completing habits!
          </p>
        ) : (
          <div className="space-y-4">
            {moodItems.map((mood) => {
              const Icon = mood.icon
              const count = moodData[mood.value] || 0
              const percentage = total > 0 ? Math.round((count / total) * 100) : 0

              return (
                <div key={mood.value} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded ${mood.bg}`}>
                        <Icon className={`h-4 w-4 ${mood.color}`} />
                      </div>
                      <span className="text-sm font-medium">{mood.label}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className={`h-2 rounded-full ${mood.bg}`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
