/*
  # Initial Database Setup for Calorie Tracker App
  
  This migration creates the basic tables needed for my IB Computer Science IA project.
  The app helps users track their daily calorie intake and reach their fitness goals.
  
  1. New Tables
    - `user_profiles`
      - Stores user information like age, weight, height, activity level
      - Links to auth.users through user_id
      - Tracks maintenance calories and goals
    
    - `meals`
      - Stores individual meals logged by users
      - Contains food name, grams, calories, macros (protein, fat, carbs)
      - Has timestamp for when meal was logged
    
    - `daily_logs`
      - Summarizes total calories per day for each user
      - Makes it easier to query history and generate charts
  
  2. Security
    - Enable RLS on all tables
    - Users can only access their own data
    - Policies restrict read/write to authenticated users
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  age integer NOT NULL,
  height integer NOT NULL,
  weight numeric NOT NULL,
  gender text NOT NULL CHECK (gender IN ('male', 'female')),
  activity_level text NOT NULL,
  maintenance_calories integer NOT NULL,
  goal_type text CHECK (goal_type IN ('lose', 'maintain', 'gain')),
  goal_weight numeric,
  target_calories integer,
  trainer_email text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create meals table
CREATE TABLE IF NOT EXISTS meals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  food_name text NOT NULL,
  grams numeric NOT NULL,
  calories numeric NOT NULL,
  protein numeric DEFAULT 0,
  fat numeric DEFAULT 0,
  carbs numeric DEFAULT 0,
  logged_at timestamptz DEFAULT now(),
  meal_date date DEFAULT CURRENT_DATE
);

-- Create daily_logs table to track daily totals
CREATE TABLE IF NOT EXISTS daily_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  log_date date DEFAULT CURRENT_DATE NOT NULL,
  total_calories numeric DEFAULT 0,
  total_protein numeric DEFAULT 0,
  total_fat numeric DEFAULT 0,
  total_carbs numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, log_date)
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for meals
CREATE POLICY "Users can view own meals"
  ON meals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own meals"
  ON meals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own meals"
  ON meals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own meals"
  ON meals FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for daily_logs
CREATE POLICY "Users can view own daily logs"
  ON daily_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own daily logs"
  ON daily_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily logs"
  ON daily_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_meals_user_date ON meals(user_id, meal_date);
CREATE INDEX IF NOT EXISTS idx_meals_logged_at ON meals(logged_at);
CREATE INDEX IF NOT EXISTS idx_daily_logs_user_date ON daily_logs(user_id, log_date);