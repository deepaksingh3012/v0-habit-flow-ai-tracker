"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { createClient } from "@/lib/supabase/client"
import { DEMO_USER_ID } from "@/lib/constants"
import { CheckCircle2 } from "lucide-react"

export function DailyCheckIn() {
  const [energy, setEnergy] = useState<number[]>([5])
  const [mood, setMood] = useState<number[]>([5])
  const [reflection, setReflection] = useState("")
  const [hasCheckedIn, setHasCheckedIn] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    checkIfCheckedInToday()
  }, [])

  const checkIfCheckedInToday = async () => {
    const supabase = createClient()
    const today = new Date().toISOString().split("T")[0]

    const { data } = await supabase
      .from("ai_interactions")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .eq("message_type", "user")
      .gte("created_at", `${today}T00:00:00`)
      .lte("created_at", `${today}T23:59:59`)
      .like("content", "%daily check-in%")
      .limit(1)

    setHasCheckedIn((data?.length || 0) > 0)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    const supabase = createClient()

    await supabase.from("ai_interactions").insert({
      user_id: DEMO_USER_ID,
      message_type: "user",
      content: `Daily check-in: Energy ${energy[0]}/10, Mood ${mood[0]}/10. ${reflection}`,
      context: {
        type: "daily_checkin",
        energy: energy[0],
        mood: mood[0],
        reflection,
      },
    })

    setHasCheckedIn(true)
    setIsSubmitting(false)
  }

  if (hasCheckedIn) {
    return (
      <Card className="border-green-500/20 bg-green-500/5">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
            <p className="font-medium">You've completed your daily check-in!</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Check-in</CardTitle>
        <CardDescription>How are you feeling today?</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Energy Level: {energy[0]}/10</Label>
          <Slider value={energy} onValueChange={setEnergy} min={1} max={10} step={1} />
        </div>

        <div className="space-y-3">
          <Label>Mood: {mood[0]}/10</Label>
          <Slider value={mood} onValueChange={setMood} min={1} max={10} step={1} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reflection">Quick reflection (optional)</Label>
          <Textarea
            id="reflection"
            placeholder="What's on your mind? Any goals for today?"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            rows={3}
          />
        </div>

        <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Submitting..." : "Complete check-in"}
        </Button>
      </CardContent>
    </Card>
  )
}
