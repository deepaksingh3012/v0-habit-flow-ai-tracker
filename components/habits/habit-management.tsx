"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Habit } from "@/lib/types/database"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Trash2, Archive } from "lucide-react"
import { CreateHabitDialog } from "./create-habit-dialog"
import { useRouter } from "next/navigation"

export function HabitManagement() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    loadHabits()
  }, [])

  const loadHabits = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("habits")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    setHabits(data || [])
  }

  const handleArchive = async (habitId: string) => {
    const supabase = createClient()
    await supabase.from("habits").update({ is_active: false }).eq("id", habitId)
    router.refresh()
    loadHabits()
  }

  const handleDelete = async (habitId: string) => {
    if (!confirm("Are you sure you want to delete this habit? This cannot be undone.")) return

    const supabase = createClient()
    await supabase.from("habits").delete().eq("id", habitId)
    loadHabits()
  }

  return (
    <>
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">My Habits</h2>
              <p className="text-sm text-muted-foreground">Manage your habits</p>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Habit
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {habits.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No habits yet. Create your first habit to get started!</p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create your first habit
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {habits.map((habit) => (
              <Card key={habit.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{habit.title}</h3>
                    {habit.description && <p className="text-sm text-muted-foreground mt-1">{habit.description}</p>}
                    <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                      <span className="capitalize">{habit.frequency}</span>
                      <span className="capitalize">{habit.category}</span>
                      <span>Current streak: {habit.streak_count} days</span>
                      <span>Best: {habit.best_streak} days</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleArchive(habit.id)}>
                      <Archive className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(habit.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <CreateHabitDialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen} />
    </>
  )
}
