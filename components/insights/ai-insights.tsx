"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { UserInsight } from "@/lib/types/database"
import { Card, CardContent } from "@/components/ui/card"
import { Sparkles, TrendingUp, AlertCircle, PartyPopper } from "lucide-react"
import { Button } from "@/components/ui/button"

const insightIcons = {
  pattern: TrendingUp,
  suggestion: Sparkles,
  celebration: PartyPopper,
  warning: AlertCircle,
}

const insightColors = {
  pattern: "text-blue-600 bg-blue-500/10",
  suggestion: "text-purple-600 bg-purple-500/10",
  celebration: "text-green-600 bg-green-500/10",
  warning: "text-orange-600 bg-orange-500/10",
}

export function AIInsights() {
  const [insights, setInsights] = useState<UserInsight[]>([])
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    loadInsights()
  }, [])

  const loadInsights = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("user_insights")
      .select("*")
      .eq("is_read", false)
      .order("created_at", { ascending: false })
      .limit(3)

    setInsights(data || [])
  }

  const generateInsights = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch("/api/insights/generate", {
        method: "POST",
      })

      if (response.ok) {
        await loadInsights()
      }
    } catch (error) {
      console.error("Error generating insights:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const markAsRead = async (insightId: string) => {
    const supabase = createClient()
    await supabase.from("user_insights").update({ is_read: true }).eq("id", insightId)
    setInsights(insights.filter((i) => i.id !== insightId))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">AI-Powered Insights</h3>
          <p className="text-sm text-muted-foreground">Personalized patterns and suggestions</p>
        </div>
        <Button onClick={generateInsights} disabled={isGenerating} variant="outline">
          <Sparkles className="h-4 w-4 mr-2" />
          {isGenerating ? "Generating..." : "Generate Insights"}
        </Button>
      </div>

      {insights.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">
              No new insights yet. Click "Generate Insights" to analyze your habit patterns.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {insights.map((insight) => {
            const Icon = insightIcons[insight.insight_type]
            const colorClass = insightColors[insight.insight_type]

            return (
              <Card key={insight.id}>
                <CardContent className="pt-6">
                  <div className="flex gap-4">
                    <div className={`p-2 rounded-lg h-fit ${colorClass}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <h4 className="font-semibold">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                      <Button variant="ghost" size="sm" onClick={() => markAsRead(insight.id)} className="mt-2">
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
