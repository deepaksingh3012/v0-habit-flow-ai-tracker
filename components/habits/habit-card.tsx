"use client"

import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import type { Habit } from "@/lib/types/database"
import { Flame } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { CompletionDialog } from "./completion-dialog"
import { WeeklyView } from "@/components/dashboard/weekly-view"

interface HabitCardProps {
  habit: Habit
  isCompleted: boolean
  onComplete: (habitId: string, mood?: string, note?: string) => void
  onUncomplete: (habitId: string) => void
}

export function HabitCard({ habit, isCompleted, onComplete, onUncomplete }: HabitCardProps) {
  const [showCompletionDialog, setShowCompletionDialog] = useState(false)

  const handleCheckboxChange = (checked: boolean) => {
    if (checked) {
      setShowCompletionDialog(true)
    } else {
      onUncomplete(habit.id)
    }
  }

  const handleDialogComplete = (mood?: string, note?: string) => {
    onComplete(habit.id, mood, note)
    setShowCompletionDialog(false)
  }

  return (
    <>
      <Card className={cn("p-4 transition-all", isCompleted && "bg-primary/5 border-primary/20")}>
        <div className="flex items-center gap-4">
          <Checkbox checked={isCompleted} onCheckedChange={handleCheckboxChange} className="h-6 w-6" />

          <div className="flex-1">
            <h3 className={cn("font-medium", isCompleted && "line-through text-muted-foreground")}>{habit.title}</h3>
            {habit.description && <p className="text-sm text-muted-foreground mt-1">{habit.description}</p>}
            <div className="mt-3">
              <WeeklyView habitId={habit.id} />
            </div>
          </div>

          {habit.streak_count > 0 && (
            <div className="flex items-center gap-2 bg-orange-500/10 text-orange-600 px-3 py-1 rounded-full">
              <Flame className="h-4 w-4" />
              <span className="text-sm font-semibold">{habit.streak_count}</span>
            </div>
          )}
        </div>
      </Card>

      <CompletionDialog
        open={showCompletionDialog}
        onOpenChange={setShowCompletionDialog}
        onComplete={handleDialogComplete}
        habitTitle={habit.title}
      />
    </>
  )
}
