"use client"

import { Card } from "@/components/ui/card"
import { MessageSquare } from "lucide-react"

interface SuggestedPromptsProps {
  onSelectPrompt: (prompt: string) => void
}

const prompts = [
  {
    title: "Motivation tips",
    prompt: "How can I stay motivated when I miss a day?",
  },
  {
    title: "Morning routine",
    prompt: "What are some tips for building a morning routine?",
  },
  {
    title: "Struggling with consistency",
    prompt: "I'm struggling with consistency. Any advice?",
  },
  {
    title: "Setting goals",
    prompt: "How do I know if I'm setting realistic goals?",
  },
]

export function SuggestedPrompts({ onSelectPrompt }: SuggestedPromptsProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">Try asking:</h3>
      <div className="grid grid-cols-2 gap-2">
        {prompts.map((item) => (
          <Card
            key={item.prompt}
            className="p-3 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => onSelectPrompt(item.prompt)}
          >
            <div className="flex items-start gap-2">
              <MessageSquare className="h-4 w-4 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">{item.title}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
