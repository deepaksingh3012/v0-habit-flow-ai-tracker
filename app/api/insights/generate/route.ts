import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { DEMO_USER_ID } from "@/lib/constants"
import { generateText } from "ai"

export async function POST() {
  try {
    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    // Get user's habits and logs
    const { data: habits } = await supabase.from("habits").select("*").eq("user_id", DEMO_USER_ID).eq("is_active", true)

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { data: logs } = await supabase
      .from("habit_logs")
      .select("*, habits(*)")
      .eq("user_id", DEMO_USER_ID)
      .gte("completed_at", thirtyDaysAgo.toISOString())

    // Build context
    const habitContext = habits
      ?.map(
        (h) =>
          `${h.title}: ${h.streak_count} day streak (best: ${h.best_streak}), ${h.frequency} frequency, category: ${h.category}`,
      )
      .join("\n")

    const completionsByDay: Record<string, number> = {}
    logs?.forEach((log) => {
      const day = log.completed_at.split("T")[0]
      completionsByDay[day] = (completionsByDay[day] || 0) + 1
    })

    const systemPrompt = `You are an AI habit coach analyzing user behavior patterns. Generate 2-3 specific, actionable insights from the user's habit data.

User's habits:
${habitContext || "No habits"}

Recent activity (last 30 days):
- Total completions: ${logs?.length || 0}
- Days with activity: ${Object.keys(completionsByDay).length}

Return a JSON array of insights with this structure:
[
  {
    "insight_type": "pattern" | "suggestion" | "celebration" | "warning",
    "title": "Short title (max 50 chars)",
    "description": "Detailed insight (max 150 chars)",
    "priority": "high" | "medium" | "low"
  }
]

Focus on:
- Celebrating wins and positive patterns
- Identifying consistency trends
- Suggesting improvements
- Recognizing habits that need attention

Be encouraging, specific, and actionable.`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: systemPrompt,
    })

    // Parse insights and save to database
    const insights = JSON.parse(text)

    const insightsToInsert = insights.map((insight: any) => ({
      user_id: DEMO_USER_ID,
      insight_type: insight.insight_type,
      title: insight.title,
      description: insight.description,
      priority: insight.priority,
    }))

    await supabase.from("user_insights").insert(insightsToInsert)

    return Response.json({ success: true })
  } catch (error) {
    console.error("Error generating insights:", error)
    return Response.json({ error: "Failed to generate insights" }, { status: 500 })
  }
}
