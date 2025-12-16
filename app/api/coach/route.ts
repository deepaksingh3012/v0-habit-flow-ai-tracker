import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { DEMO_USER_ID } from "@/lib/constants"
import { generateText } from "ai"

export async function POST(request: Request) {
  try {
    const { message } = await request.json()

    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    // Get user's habits and recent activity for context
    const { data: habits } = await supabase.from("habits").select("*").eq("user_id", DEMO_USER_ID).eq("is_active", true)

    const today = new Date().toISOString().split("T")[0]
    const { data: todayLogs } = await supabase
      .from("habit_logs")
      .select("*, habits(*)")
      .eq("user_id", DEMO_USER_ID)
      .gte("completed_at", `${today}T00:00:00`)

    // Get recent check-ins
    const { data: recentCheckIns } = await supabase
      .from("ai_interactions")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .like("content", "%check-in%")
      .order("created_at", { ascending: false })
      .limit(3)

    // Build context for AI
    const habitContext = habits
      ?.map((h) => `- ${h.title} (${h.frequency}, current streak: ${h.streak_count} days, best: ${h.best_streak} days)`)
      .join("\n")

    const completedToday = todayLogs?.map((log) => log.habits?.title).join(", ") || "none"

    const systemPrompt = `You are a supportive, empathetic habit coach. Your role is to:
- Provide encouragement and celebrate wins (no matter how small)
- Offer practical, science-backed advice on habit formation
- Help users overcome obstacles without judgment
- Use behavioral science principles (small wins, habit stacking, environmental design)
- Be warm, understanding, and never guilt-inducing

User's current habits:
${habitContext || "No habits yet"}

Completed today: ${completedToday}

Recent mood/energy from check-ins: ${recentCheckIns?.map((c) => c.content).join("; ") || "No recent check-ins"}

Keep responses conversational, supportive, and actionable. Use "you" language and focus on progress over perfection.`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
    })

    return Response.json({ reply: text })
  } catch (error) {
    console.error("Error in coach API:", error)
    return Response.json({ error: "Failed to generate response" }, { status: 500 })
  }
}
