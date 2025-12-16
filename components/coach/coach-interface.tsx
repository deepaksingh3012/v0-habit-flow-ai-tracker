"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { DEMO_USER_ID } from "@/lib/constants"
import type { AIInteraction } from "@/lib/types/database"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

export function CoachInterface() {
  const [messages, setMessages] = useState<AIInteraction[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadMessages()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const loadMessages = async () => {
    const supabase = createClient()

    const { data } = await supabase
      .from("ai_interactions")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .order("created_at", { ascending: true })
      .limit(50)

    setMessages(data || [])
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const supabase = createClient()

    // Add user message
    const userMessage = {
      user_id: DEMO_USER_ID,
      message_type: "user" as const,
      content: input,
      context: {},
    }

    const { data: savedUserMessage } = await supabase.from("ai_interactions").insert(userMessage).select().single()

    if (savedUserMessage) {
      setMessages([...messages, savedUserMessage])
    }

    setInput("")
    setIsLoading(true)

    // Generate AI response
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      })

      const { reply } = await response.json()

      // Save AI response
      const assistantMessage = {
        user_id: DEMO_USER_ID,
        message_type: "assistant" as const,
        content: reply,
        context: {},
      }

      const { data: savedAssistantMessage } = await supabase
        .from("ai_interactions")
        .insert(assistantMessage)
        .select()
        .single()

      if (savedAssistantMessage) {
        setMessages((prev) => [...prev, savedAssistantMessage])
      }
    } catch (error) {
      console.error("Error generating AI response:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      <div className="flex-1 overflow-y-auto container mx-auto px-6 py-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Welcome to your AI Coach</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Ask me anything about your habits, get personalized advice, or share how you're feeling today.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 max-w-2xl">
              <Button
                variant="outline"
                onClick={() => setInput("How can I stay motivated when I miss a day?")}
                className="text-left h-auto py-3"
              >
                How can I stay motivated when I miss a day?
              </Button>
              <Button
                variant="outline"
                onClick={() => setInput("What are some tips for building a morning routine?")}
                className="text-left h-auto py-3"
              >
                What are some tips for building a morning routine?
              </Button>
              <Button
                variant="outline"
                onClick={() => setInput("I'm struggling with consistency. Any advice?")}
                className="text-left h-auto py-3"
              >
                I'm struggling with consistency. Any advice?
              </Button>
              <Button
                variant="outline"
                onClick={() => setInput("How do I know if I'm setting realistic goals?")}
                className="text-left h-auto py-3"
              >
                How do I know if I'm setting realistic goals?
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-3xl mx-auto">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex", message.message_type === "user" ? "justify-end" : "justify-start")}
              >
                <Card
                  className={cn(
                    "max-w-[80%] p-4",
                    message.message_type === "user" ? "bg-primary text-primary-foreground" : "bg-card",
                  )}
                >
                  {message.message_type === "assistant" && (
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span className="text-xs font-semibold text-primary">AI Coach</span>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                </Card>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <Card className="max-w-[80%] p-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                </Card>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="border-t bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex gap-2 max-w-3xl mx-auto">
            <Textarea
              placeholder="Ask your coach anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={isLoading}
              rows={1}
              className="resize-none"
            />
            <Button onClick={handleSend} disabled={isLoading || !input.trim()} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
