"use client"

import { useState } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CompletionChart } from "./completion-chart"
import { StreakAnalysis } from "./streak-analysis"
import { MoodTrends } from "./mood-trends"
import { AIInsights } from "./ai-insights"

export function InsightsDashboard() {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "year">("week")

  return (
    <div className="container mx-auto px-6 py-8 space-y-6">
      <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as typeof timeRange)}>
        <TabsList>
          <TabsTrigger value="week">Last 7 days</TabsTrigger>
          <TabsTrigger value="month">Last 30 days</TabsTrigger>
          <TabsTrigger value="year">Last year</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-6">
        <AIInsights />
        <CompletionChart timeRange={timeRange} />
        <div className="grid md:grid-cols-2 gap-6">
          <StreakAnalysis />
          <MoodTrends timeRange={timeRange} />
        </div>
      </div>
    </div>
  )
}
