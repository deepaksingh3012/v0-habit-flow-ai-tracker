-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Removed auth.users references and simplified schema for no-auth use
-- Create a simple user identifier (can be session-based or demo user)
CREATE TABLE IF NOT EXISTS public.app_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  display_name TEXT,
  timezone TEXT DEFAULT 'UTC',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert a default demo user for the app
INSERT INTO public.app_users (id, display_name) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Demo User')
ON CONFLICT (id) DO NOTHING;

-- Create habits table
CREATE TABLE IF NOT EXISTS public.habits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  frequency TEXT NOT NULL, -- daily, weekly, custom
  frequency_config JSONB, -- {days: [0,1,2,3,4,5,6]} for weekly
  reminder_time TIME,
  reminder_enabled BOOLEAN DEFAULT TRUE,
  category TEXT, -- health, productivity, mindfulness, learning, social, other
  streak_count INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create habit_logs table (tracks daily completions)
CREATE TABLE IF NOT EXISTS public.habit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  note TEXT,
  mood TEXT, -- great, good, okay, struggling
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create habit_skip_logs table (tracks skipped days with reasons)
CREATE TABLE IF NOT EXISTS public.habit_skip_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  skipped_at TIMESTAMPTZ DEFAULT NOW(),
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ai_interactions table (stores AI coaching conversations)
CREATE TABLE IF NOT EXISTS public.ai_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  message_type TEXT NOT NULL, -- user, assistant
  content TEXT NOT NULL,
  context JSONB, -- habit_id, streak_data, etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_insights table (stores AI-generated insights)
CREATE TABLE IF NOT EXISTS public.user_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL, -- pattern, suggestion, celebration, warning
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT DEFAULT 'medium', -- high, medium, low
  is_read BOOLEAN DEFAULT FALSE,
  related_habit_id UUID REFERENCES public.habits(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_habits_user_id ON public.habits(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_habit_id ON public.habit_logs(habit_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_id ON public.habit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_completed_at ON public.habit_logs(completed_at);
CREATE INDEX IF NOT EXISTS idx_ai_interactions_user_id ON public.ai_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_insights_user_id ON public.user_insights(user_id);
