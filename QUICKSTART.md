# Quick Start Guide

Get your Speech Emotion Recognition app running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

Your Supabase credentials are already in the `.env` file. If you need to update them:

1. Go to [supabase.com](https://supabase.com)
2. Open your project
3. Go to Settings > API
4. Copy your URL and anon key
5. Update `.env`:

```env
VITE_SUPABASE_URL=your_url_here
VITE_SUPABASE_ANON_KEY=your_key_here
```

### 3. Database Setup

The database schema is already applied! You should see a `predictions` table in your Supabase dashboard.

If not, run this SQL in the Supabase SQL Editor:

```sql
CREATE TABLE predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audio_filename text NOT NULL,
  emotion text NOT NULL,
  confidence numeric NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  audio_duration numeric,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON predictions FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public insert" ON predictions FOR INSERT TO anon WITH CHECK (true);
```

### 4. Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Using the App

### Record Audio
1. Click "Start Recording"
2. Speak into your microphone
3. Click "Stop Recording"
4. View the emotion result!

### Upload Audio
1. Click "Upload Audio File"
2. Select an audio file (MP3, WAV, OGG, WEBM)
3. View the emotion result!

### View History
Scroll down to see your recent predictions in a table.

## Test Audio Files

Don't have audio files? Try these sources:

- Record your own voice saying different emotions
- Use online text-to-speech tools
- Download sample audio from:
  - [Free Sound](https://freesound.org)
  - [Zapsplat](https://www.zapsplat.com)

## Troubleshooting

### Microphone not working?
- Grant microphone permissions
- Refresh the page
- Use HTTPS (required by some browsers)

### Build errors?
```bash
rm -rf node_modules package-lock.json
npm install
```

### Database not working?
- Check `.env` file has correct Supabase credentials
- Verify the `predictions` table exists
- Check RLS policies are enabled

## Next Steps

1. ✅ Test the app with different audio samples
2. ✅ View prediction history
3. ✅ Deploy to Vercel or Netlify
4. 🚀 Integrate a real ML model (see PYTHON_ML_GUIDE.md)

## Deploy to Production

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Upload the dist/ folder to Netlify
```

## Support

- Check README.md for detailed documentation
- See PYTHON_ML_GUIDE.md for ML integration
- Review the code comments for understanding

---

Happy coding! 🎉
