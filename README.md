# Speech Emotion Recognition using AI

A modern, full-stack web application that analyzes emotions in speech using AI and machine learning. Upload audio files or record your voice in real-time to detect emotions like Happy, Sad, Angry, or Neutral with confidence scores.

![Speech Emotion Recognition](https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=800)

## Features

- **Audio Upload**: Upload audio files in multiple formats (MP3, WAV, OGG, WEBM)
- **Voice Recording**: Record voice in real-time using your microphone
- **Emotion Detection**: Detects 4 emotions: Happy, Sad, Angry, Neutral
- **Confidence Score**: Shows prediction confidence as a percentage
- **Visual Feedback**: Beautiful emoji-based results with color-coded displays
- **Prediction History**: View past predictions with timestamps in a table
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Modern UI**: Clean, animated interface with smooth transitions
- **Real-time Analysis**: Fast audio processing using Web Audio API

## Tech Stack

### Frontend
- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide React** - Icon library
- **Web Audio API** - Audio processing

### Backend
- **Supabase** - Database and backend services
- **PostgreSQL** - Database storage

### Machine Learning
- **Web Audio API** - Audio feature extraction
- **Custom Algorithm** - Emotion prediction based on audio features:
  - Energy levels
  - Zero-crossing rate
  - Spectral centroid
  - Mean amplitude

## Project Structure

```
speech-emotion-recognition/
├── src/
│   ├── components/
│   │   ├── AudioRecorder.tsx       # Voice recording component
│   │   ├── AudioUploader.tsx       # File upload component
│   │   ├── EmotionResult.tsx       # Result display with emoji
│   │   └── PredictionHistory.tsx   # History table component
│   ├── lib/
│   │   ├── supabase.ts            # Supabase client config
│   │   └── audioFeatures.ts       # Audio processing & ML logic
│   ├── App.tsx                     # Main application component
│   ├── main.tsx                    # App entry point
│   └── index.css                   # Global styles & animations
├── public/                         # Static assets
├── .env                           # Environment variables
├── package.json                   # Dependencies
├── vite.config.ts                # Vite configuration
├── tailwind.config.js            # Tailwind configuration
└── README.md                      # This file
```

## Database Schema

### predictions table
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Unique identifier (Primary Key) |
| audio_filename | text | Name of the audio file |
| emotion | text | Detected emotion (Happy/Sad/Angry/Neutral) |
| confidence | numeric | Confidence score (0-100) |
| audio_duration | numeric | Duration in seconds |
| created_at | timestamptz | Timestamp of prediction |

## How It Works

1. **Audio Input**: User uploads an audio file or records voice
2. **Audio Processing**: Web Audio API decodes the audio into a buffer
3. **Feature Extraction**: Extracts audio features:
   - Energy (volume/intensity)
   - Zero-crossing rate (pitch variation)
   - Spectral centroid (brightness of sound)
   - Mean amplitude (average loudness)
4. **Emotion Prediction**: Algorithm analyzes features to predict emotion
5. **Database Storage**: Saves prediction to Supabase database
6. **Display Results**: Shows emotion with emoji, confidence, and updates history

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account (free tier available)

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd speech-emotion-recognition
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to Project Settings > API
4. Copy your project URL and anon key

### Step 4: Configure Environment Variables

The `.env` file should already contain your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

If not, create the file and add your credentials.

### Step 5: Database Setup

The database schema is automatically applied through Supabase migrations. The `predictions` table should already be created.

If you need to manually create the table, run this SQL in the Supabase SQL Editor:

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

CREATE POLICY "Allow public read access"
  ON predictions FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public insert access"
  ON predictions FOR INSERT TO anon WITH CHECK (true);
```

### Step 6: Run the Application

```bash
npm run dev
```

The application will open at `http://localhost:5173`

### Step 7: Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` folder.

## Usage Guide

### Recording Audio
1. Click "Start Recording" button
2. Speak into your microphone
3. Click "Stop Recording" when done
4. Wait for analysis to complete

### Uploading Audio
1. Click "Upload Audio File" button
2. Select an audio file from your device
3. Wait for analysis to complete

### Viewing Results
- The detected emotion appears with an emoji
- Confidence score shows as a percentage
- Result card is color-coded by emotion

### Checking History
- Scroll down to see recent predictions
- Table shows emotion, confidence, filename, duration, and timestamp
- Automatically updates after each prediction

## Deployment

### Deploy to Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Add environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Deploy to Netlify

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist/` folder to Netlify

3. Set environment variables in Netlify dashboard

## Machine Learning Explanation

This application uses a simplified speech emotion recognition model based on audio signal processing:

### Audio Features

1. **Energy**: Measures the intensity of the audio signal
   - High energy → Happy or Angry
   - Low energy → Sad or Neutral

2. **Zero-Crossing Rate (ZCR)**: Measures how often the signal crosses zero
   - High ZCR → High-pitched, excited speech (Happy/Angry)
   - Low ZCR → Low-pitched, calm speech (Sad/Neutral)

3. **Spectral Centroid**: Measures the "brightness" of sound
   - High centroid → Brighter, more energetic speech
   - Low centroid → Darker, calmer speech

4. **Mean Amplitude**: Average loudness of the audio
   - High amplitude → Louder speech
   - Low amplitude → Quieter speech

### Emotion Classification Algorithm

The algorithm analyzes these features to classify emotions:

- **Happy**: High energy + high ZCR + moderate-high amplitude
- **Angry**: Very high energy + high spectral centroid + high amplitude
- **Sad**: Low energy + low amplitude + low ZCR
- **Neutral**: Moderate energy + moderate ZCR

### Improving the Model

For a production application, consider:

1. **Deep Learning**: Use CNN/LSTM models trained on emotion datasets
2. **MFCC Features**: Extract Mel-frequency cepstral coefficients
3. **Pre-trained Models**: Use models like wav2vec or HuBERT
4. **Larger Datasets**: Train on datasets like RAVDESS, TESS, or CREMA-D
5. **Backend Processing**: Use Python with librosa for better feature extraction

## Integrating a Real ML Model

To integrate a Python-based ML model:

1. Create a Python Flask API with your trained model
2. Deploy it separately (e.g., on Railway, Render, or Heroku)
3. Update the `processAudioFile` function in `App.tsx` to call your API
4. Send audio file to API endpoint
5. Receive prediction and display results

Example Python Flask endpoint:

```python
from flask import Flask, request, jsonify
import librosa
import numpy as np
from your_model import predict_emotion

app = Flask(__name__)

@app.route('/predict', methods=['POST'])
def predict():
    audio_file = request.files['audio']

    # Load audio
    y, sr = librosa.load(audio_file, sr=22050)

    # Extract MFCC features
    mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
    mfccs_mean = np.mean(mfccs, axis=1)

    # Predict emotion
    emotion, confidence = predict_emotion(mfccs_mean)

    return jsonify({
        'emotion': emotion,
        'confidence': float(confidence)
    })

if __name__ == '__main__':
    app.run(debug=True)
```

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (requires HTTPS for microphone access)
- Mobile browsers: Full support with microphone permission

## Troubleshooting

### Microphone Not Working
- Ensure you've granted microphone permissions
- Check if another app is using the microphone
- Try refreshing the page

### Audio Upload Failed
- Check file format (MP3, WAV, OGG, WEBM supported)
- Ensure file size is reasonable (< 10MB recommended)
- Try a different audio file

### Predictions Not Saving
- Check Supabase connection in browser console
- Verify environment variables are set correctly
- Check Supabase RLS policies are properly configured

### Build Errors
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear build cache
rm -rf dist
npm run build
```

## Future Enhancements

- [ ] Support for more emotions (Fear, Disgust, Surprise)
- [ ] Real-time emotion tracking during recording
- [ ] Audio visualization with waveforms
- [ ] Export history to CSV
- [ ] User authentication and personal history
- [ ] Integration with Python deep learning models
- [ ] Multi-language support
- [ ] Emotion intensity levels
- [ ] Audio preprocessing (noise reduction)
- [ ] Batch audio processing

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Credits

- Built with React, TypeScript, and Supabase
- Icons by Lucide React
- Stock photos from Pexels

## Support

For questions or issues:
- Open an issue on GitHub
- Check the troubleshooting section
- Review Supabase documentation

---

Built with ❤️ using modern web technologies
# speech-emotion-recoginition
