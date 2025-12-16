"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Smile, Meh, Frown, SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface CompletionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onComplete: (mood?: string, note?: string) => void
  habitTitle: string
}

const moods = [
  { value: "great", label: "Great", icon: SparklesIcon, color: "text-green-500" },
  { value: "good", label: "Good", icon: Smile, color: "text-blue-500" },
  { value: "okay", label: "Okay", icon: Meh, color: "text-yellow-500" },
  { value: "struggling", label: "Struggling", icon: Frown, color: "text-orange-500" },
]

export function CompletionDialog({ open, onOpenChange, onComplete, habitTitle }: CompletionDialogProps) {
  const [selectedMood, setSelectedMood] = useState<string>()
  const [note, setNote] = useState("")

  const handleComplete = () => {
    onComplete(selectedMood, note)
    setSelectedMood(undefined)
    setNote("")
  }

  const handleSkip = () => {
    onComplete()
    setSelectedMood(undefined)
    setNote("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nice work!</DialogTitle>
          <DialogDescription>How did {habitTitle} go today?</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>How are you feeling?</Label>
            <div className="grid grid-cols-4 gap-2">
              {moods.map((mood) => {
                const Icon = mood.icon
                return (
                  <button
                    key={mood.value}
                    onClick={() => setSelectedMood(mood.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all hover:border-primary/50",
                      selectedMood === mood.value ? "border-primary bg-primary/5" : "border-border",
                    )}
                  >
                    <Icon className={cn("h-6 w-6", mood.color)} />
                    <span className="text-xs font-medium">{mood.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Add a note (optional)</Label>
            <Textarea
              id="note"
              placeholder="Any thoughts or observations?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSkip} className="flex-1 bg-transparent">
            Skip
          </Button>
          <Button onClick={handleComplete} className="flex-1">
            Complete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
