import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface EmotionScores {
  Happy: number;
  Sad: number;
  Angry: number;
  Neutral: number;
}

export interface Prediction {
  id: string;
  audio_filename: string;
  emotion: string;
  confidence: number;
  emotion_scores?: EmotionScores | null;
  audio_duration?: number;
  created_at: string;
}
