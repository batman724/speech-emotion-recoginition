/*
  # Speech Emotion Recognition - Predictions Table

  ## Overview
  Creates the core database schema for storing speech emotion recognition predictions.

  ## New Tables
  
  ### `predictions`
  Stores all emotion prediction results from audio analysis.
  
  **Columns:**
  - `id` (uuid, primary key): Unique identifier for each prediction
  - `audio_filename` (text): Name of the uploaded/recorded audio file
  - `emotion` (text): Predicted emotion (Happy, Sad, Angry, Neutral)
  - `confidence` (numeric): Confidence score (0-100)
  - `audio_duration` (numeric, optional): Duration of audio in seconds
  - `created_at` (timestamptz): Timestamp when prediction was made
  
  ## Security
  - Enable Row Level Security (RLS) on predictions table
  - Add policy for public read access (for demo purposes)
  - Add policy for public insert access (for demo purposes)
  
  ## Notes
  - Public access is enabled for educational/demo purposes
  - In production, you should add authentication and restrict access per user
*/

CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audio_filename text NOT NULL,
  emotion text NOT NULL,
  confidence numeric NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  audio_duration numeric,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON predictions
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access"
  ON predictions
  FOR INSERT
  TO anon
  WITH CHECK (true);