import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Sparkles, Target, TrendingUp } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="flex flex-col items-center text-center space-y-8 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            AI-Powered Habit Tracking
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance">
            Build habits that stick with <span className="text-primary">AI coaching</span>
          </h1>

          <p className="text-xl text-muted-foreground text-balance leading-relaxed">
            HabitFlow combines behavioral science with AI to help you build consistent habits. Get personalized
            insights, predictive coaching, and celebrate every win.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Button size="lg" asChild>
              <Link href="/dashboard">Get started</Link>
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-24 max-w-5xl mx-auto">
          <div className="bg-card p-6 rounded-lg border">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Smart Tracking</h3>
            <p className="text-muted-foreground">
              Track daily habits with flexible schedules and get automatic streak calculations
            </p>
          </div>

          <div className="bg-card p-6 rounded-lg border">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">AI Coach</h3>
            <p className="text-muted-foreground">
              Get personalized encouragement and insights from your AI habit coach
            </p>
          </div>

          <div className="bg-card p-6 rounded-lg border">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Progress Insights</h3>
            <p className="text-muted-foreground">
              Visualize your progress with detailed analytics and pattern recognition
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
