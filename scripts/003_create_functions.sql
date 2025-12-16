-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'display_name', NULL)
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN new;
END;
$$;

-- Trigger to create profile on user signup
-- Removed auth trigger and simplified for no-auth use

-- Function to update streak counts
CREATE OR REPLACE FUNCTION public.update_habit_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  last_log_date DATE;
  current_streak INTEGER;
BEGIN
  -- Get the date of the last log before this one
  SELECT DATE(completed_at) INTO last_log_date
  FROM public.habit_logs
  WHERE habit_id = NEW.habit_id
    AND id != NEW.id
  ORDER BY completed_at DESC
  LIMIT 1;

  -- Get current streak from habits table
  SELECT streak_count INTO current_streak
  FROM public.habits
  WHERE id = NEW.habit_id;

  -- If this is the first log or consecutive day, increment streak
  IF last_log_date IS NULL OR DATE(NEW.completed_at) = last_log_date + INTERVAL '1 day' THEN
    current_streak := current_streak + 1;
  ELSIF DATE(NEW.completed_at) = last_log_date THEN
    -- Same day, don't change streak
    RETURN NEW;
  ELSE
    -- Streak broken, reset to 1
    current_streak := 1;
  END IF;

  -- Update habit with new streak
  UPDATE public.habits
  SET 
    streak_count = current_streak,
    best_streak = GREATEST(best_streak, current_streak),
    updated_at = NOW()
  WHERE id = NEW.habit_id;

  RETURN NEW;
END;
$$;

-- Trigger to update streaks on habit log insert
DROP TRIGGER IF EXISTS on_habit_log_created ON public.habit_logs;
CREATE TRIGGER on_habit_log_created
  AFTER INSERT ON public.habit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_habit_streak();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Add updated_at triggers to tables
DROP TRIGGER IF EXISTS update_app_users_updated_at ON public.app_users;
CREATE TRIGGER update_app_users_updated_at
  BEFORE UPDATE ON public.app_users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_habits_updated_at ON public.habits;
CREATE TRIGGER update_habits_updated_at
  BEFORE UPDATE ON public.habits
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();
