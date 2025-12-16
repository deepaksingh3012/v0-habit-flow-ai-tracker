export type Habit = {
  id: string
  user_id: string
  title: string
  description?: string
  frequency: "daily" | "weekly" | "custom"
  frequency_config?: {
    days?: number[] // 0-6 for Sun-Sat
  }
  reminder_time?: string
  reminder_enabled: boolean
  category?: string
  streak_count: number
  best_streak: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export type HabitLog = {
  id: string
  habit_id: string
  user_id: string
  completed_at: string
  note?: string
  mood?: "great" | "good" | "okay" | "struggling"
  created_at: string
}

export type HabitSkipLog = {
  id: string
  habit_id: string
  user_id: string
  skipped_at: string
  reason?: string
  created_at: string
}

export type Profile = {
  id: string
  display_name?: string
  timezone: string
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

export type AIInteraction = {
  id: string
  user_id: string
  message_type: "user" | "assistant"
  content: string
  context?: Record<string, unknown>
  created_at: string
}

export type UserInsight = {
  id: string
  user_id: string
  insight_type: "pattern" | "suggestion" | "celebration" | "warning"
  title: string
  description: string
  priority: "high" | "medium" | "low"
  is_read: boolean
  related_habit_id?: string
  created_at: string
  expires_at?: string
}
