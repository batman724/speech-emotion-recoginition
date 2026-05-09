# Python Machine Learning Integration Guide

This guide explains how to build and integrate a real Speech Emotion Recognition (SER) model using Python, Flask, and popular ML libraries.

## Table of Contents
1. [Building a ML Model](#building-a-ml-model)
2. [Flask API Implementation](#flask-api-implementation)
3. [Frontend Integration](#frontend-integration)
4. [Deployment Options](#deployment-options)

## Building a ML Model

### Required Libraries

```bash
pip install numpy pandas scikit-learn librosa tensorflow keras flask flask-cors
```

### Dataset Options

Popular SER datasets:
- **RAVDESS**: Ryerson Audio-Visual Database of Emotional Speech and Song
- **TESS**: Toronto Emotional Speech Set
- **CREMA-D**: Crowd-sourced Emotional Multimodal Actors Dataset
- **SAVEE**: Surrey Audio-Visual Expressed Emotion
- **EmoDB**: Berlin Database of Emotional Speech

### Feature Extraction with Librosa

```python
import librosa
import numpy as np

def extract_features(audio_path):
    """
    Extract audio features for emotion recognition
    """
    # Load audio file
    y, sr = librosa.load(audio_path, duration=3, sr=22050)

    # Extract MFCC features (most important for emotion recognition)
    mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
    mfccs_mean = np.mean(mfccs.T, axis=0)

    # Extract additional features
    chroma = librosa.feature.chroma_stft(y=y, sr=sr)
    chroma_mean = np.mean(chroma.T, axis=0)

    mel = librosa.feature.melspectrogram(y=y, sr=sr)
    mel_mean = np.mean(mel.T, axis=0)

    # Combine all features
    features = np.concatenate([mfccs_mean, chroma_mean, mel_mean])

    return features

def extract_features_from_buffer(audio_buffer, sr=22050):
    """
    Extract features from audio buffer (for real-time processing)
    """
    # MFCC
    mfccs = librosa.feature.mfcc(y=audio_buffer, sr=sr, n_mfcc=40)
    mfccs_mean = np.mean(mfccs.T, axis=0)

    # Zero Crossing Rate
    zcr = librosa.feature.zero_crossing_rate(audio_buffer)
    zcr_mean = np.mean(zcr)

    # Spectral Centroid
    spectral_centroids = librosa.feature.spectral_centroid(y=audio_buffer, sr=sr)
    spectral_centroids_mean = np.mean(spectral_centroids)

    # RMS Energy
    rms = librosa.feature.rms(y=audio_buffer)
    rms_mean = np.mean(rms)

    return mfccs_mean, zcr_mean, spectral_centroids_mean, rms_mean
```

### Simple Model Training (Scikit-learn)

```python
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report
import pickle

def train_model(X, y):
    """
    Train a Random Forest classifier for emotion recognition

    X: Feature matrix
    y: Emotion labels
    """
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Normalize features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Train model
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=20,
        random_state=42
    )
    model.fit(X_train_scaled, y_train)

    # Evaluate
    y_pred = model.predict(X_test_scaled)
    accuracy = accuracy_score(y_test, y_pred)

    print(f"Model Accuracy: {accuracy * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))

    # Save model and scaler
    with open('emotion_model.pkl', 'wb') as f:
        pickle.dump(model, f)

    with open('scaler.pkl', 'wb') as f:
        pickle.dump(scaler, f)

    return model, scaler

# Example usage
# X = features_array  # Shape: (n_samples, n_features)
# y = labels_array    # Shape: (n_samples,)
# model, scaler = train_model(X, y)
```

### Deep Learning Model (CNN)

```python
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout, Conv1D, MaxPooling1D, Flatten
from tensorflow.keras.utils import to_categorical

def create_cnn_model(input_shape, num_classes):
    """
    Create a 1D CNN for emotion recognition
    """
    model = Sequential([
        Conv1D(256, 5, padding='same', activation='relu', input_shape=input_shape),
        MaxPooling1D(pool_size=5),
        Dropout(0.3),

        Conv1D(128, 5, padding='same', activation='relu'),
        MaxPooling1D(pool_size=5),
        Dropout(0.3),

        Conv1D(64, 5, padding='same', activation='relu'),
        MaxPooling1D(pool_size=5),
        Dropout(0.3),

        Flatten(),
        Dense(128, activation='relu'),
        Dropout(0.4),
        Dense(num_classes, activation='softmax')
    ])

    model.compile(
        optimizer='adam',
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    return model

def train_cnn_model(X, y, epochs=50):
    """
    Train the CNN model
    """
    # Reshape for CNN (samples, timesteps, features)
    X = X.reshape(X.shape[0], X.shape[1], 1)

    # One-hot encode labels
    y_encoded = to_categorical(y)

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42
    )

    # Create model
    model = create_cnn_model((X.shape[1], 1), y_encoded.shape[1])

    # Train
    history = model.fit(
        X_train, y_train,
        validation_data=(X_test, y_test),
        epochs=epochs,
        batch_size=32
    )

    # Save model
    model.save('emotion_cnn_model.h5')

    return model, history
```

## Flask API Implementation

### Complete Flask Server

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import librosa
import numpy as np
import pickle
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend access

# Load trained model and scaler
with open('emotion_model.pkl', 'rb') as f:
    model = pickle.load(f)

with open('scaler.pkl', 'rb') as f:
    scaler = pickle.load(f)

# Emotion labels
EMOTIONS = ['Happy', 'Sad', 'Angry', 'Neutral']

# Configure upload folder
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'wav', 'mp3', 'ogg', 'webm', 'm4a'}
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_features(audio_path):
    """Extract audio features"""
    try:
        # Load audio
        y, sr = librosa.load(audio_path, duration=3, sr=22050)

        # Extract MFCC
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
        mfccs_mean = np.mean(mfccs.T, axis=0)

        # Extract Chroma
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        chroma_mean = np.mean(chroma.T, axis=0)

        # Extract Mel Spectrogram
        mel = librosa.feature.melspectrogram(y=y, sr=sr)
        mel_mean = np.mean(mel.T, axis=0)

        # Combine features
        features = np.concatenate([mfccs_mean, chroma_mean, mel_mean])

        return features
    except Exception as e:
        print(f"Error extracting features: {e}")
        return None

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'API is running'})

@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict emotion from audio file

    Expected: multipart/form-data with 'audio' file
    Returns: JSON with emotion and confidence
    """
    try:
        # Check if file is present
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400

        file = request.files['audio']

        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type'}), 400

        # Save file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # Extract features
        features = extract_features(filepath)

        if features is None:
            os.remove(filepath)
            return jsonify({'error': 'Failed to process audio'}), 500

        # Normalize features
        features_scaled = scaler.transform([features])

        # Predict emotion
        prediction = model.predict(features_scaled)[0]
        probabilities = model.predict_proba(features_scaled)[0]

        emotion = EMOTIONS[prediction]
        confidence = float(probabilities[prediction] * 100)

        # Get all emotion probabilities
        emotion_scores = {
            EMOTIONS[i]: float(probabilities[i] * 100)
            for i in range(len(EMOTIONS))
        }

        # Clean up uploaded file
        os.remove(filepath)

        # Return prediction
        return jsonify({
            'emotion': emotion,
            'confidence': round(confidence, 2),
            'all_scores': emotion_scores
        })

    except Exception as e:
        print(f"Error in prediction: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/predict-base64', methods=['POST'])
def predict_base64():
    """
    Predict emotion from base64 encoded audio

    Expected: JSON with 'audio' (base64 string) and 'format' (file extension)
    Returns: JSON with emotion and confidence
    """
    try:
        data = request.get_json()

        if 'audio' not in data:
            return jsonify({'error': 'No audio data provided'}), 400

        import base64
        import tempfile

        # Decode base64 audio
        audio_data = base64.b64decode(data['audio'])
        file_format = data.get('format', 'wav')

        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix=f'.{file_format}') as tmp_file:
            tmp_file.write(audio_data)
            tmp_path = tmp_file.name

        # Extract features
        features = extract_features(tmp_path)

        if features is None:
            os.remove(tmp_path)
            return jsonify({'error': 'Failed to process audio'}), 500

        # Normalize and predict
        features_scaled = scaler.transform([features])
        prediction = model.predict(features_scaled)[0]
        probabilities = model.predict_proba(features_scaled)[0]

        emotion = EMOTIONS[prediction]
        confidence = float(probabilities[prediction] * 100)

        # Clean up
        os.remove(tmp_path)

        return jsonify({
            'emotion': emotion,
            'confidence': round(confidence, 2)
        })

    except Exception as e:
        print(f"Error in prediction: {e}")
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
```

### requirements.txt for Flask API

```
flask==3.0.0
flask-cors==4.0.0
librosa==0.10.1
numpy==1.24.3
scikit-learn==1.3.0
scipy==1.11.3
werkzeug==3.0.1
```

## Frontend Integration

### Update App.tsx to Call Flask API

```typescript
const processAudioFile = async (file: File, duration?: number) => {
  setIsProcessing(true);
  setCurrentPrediction(null);

  try {
    // Create FormData
    const formData = new FormData();
    formData.append('audio', file);

    // Call Flask API
    const response = await fetch('http://localhost:5000/predict', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Prediction failed');
    }

    const result = await response.json();

    setCurrentPrediction({
      emotion: result.emotion,
      confidence: result.confidence,
    });

    // Save to Supabase
    const actualDuration = duration || 0;

    const { error } = await supabase.from('predictions').insert({
      audio_filename: file.name,
      emotion: result.emotion,
      confidence: result.confidence,
      audio_duration: actualDuration,
    });

    if (error) {
      console.error('Error saving prediction:', error);
    } else {
      setHistoryKey((prev) => prev + 1);
    }
  } catch (error) {
    console.error('Error processing audio:', error);
    alert('Failed to process audio. Please try again.');
  } finally {
    setIsProcessing(false);
  }
};
```

## Deployment Options

### 1. Deploy Flask API to Railway

1. Create `railway.toml`:
```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "gunicorn app:app"
```

2. Add `gunicorn` to requirements.txt:
```
gunicorn==21.2.0
```

3. Deploy:
```bash
railway login
railway init
railway up
```

### 2. Deploy to Render

1. Create account on render.com
2. Create new Web Service
3. Connect GitHub repository
4. Configure:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app`

### 3. Deploy to Heroku

```bash
heroku create your-app-name
heroku config:set FLASK_ENV=production
git push heroku main
```

### 4. Deploy with Docker

Create `Dockerfile`:

```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

Build and run:
```bash
docker build -t emotion-api .
docker run -p 5000:5000 emotion-api
```

## Testing the API

### Using cURL

```bash
# Test health endpoint
curl http://localhost:5000/health

# Test prediction
curl -X POST -F "audio=@test_audio.wav" http://localhost:5000/predict
```

### Using Python

```python
import requests

url = 'http://localhost:5000/predict'
files = {'audio': open('test_audio.wav', 'rb')}

response = requests.post(url, files=files)
print(response.json())
```

## Performance Optimization

1. **Model Optimization**:
   - Use quantization to reduce model size
   - Implement model caching
   - Use batch prediction for multiple files

2. **API Optimization**:
   - Add request caching with Redis
   - Implement rate limiting
   - Use async processing for long requests

3. **Feature Extraction**:
   - Precompute common feature extractors
   - Use multi-threading for parallel processing
   - Optimize librosa settings

## Best Practices

1. **Security**:
   - Validate all uploaded files
   - Limit file sizes
   - Use HTTPS in production
   - Implement authentication

2. **Error Handling**:
   - Handle invalid audio formats
   - Catch extraction errors
   - Provide meaningful error messages

3. **Monitoring**:
   - Log all predictions
   - Track API performance
   - Monitor model accuracy

## Conclusion

This guide provides a complete pipeline for integrating a real ML model with your Speech Emotion Recognition application. Start with the simple scikit-learn model and gradually upgrade to deep learning models for better accuracy.

For questions or issues, refer to:
- Librosa documentation: https://librosa.org
- Flask documentation: https://flask.palletsprojects.com
- Scikit-learn documentation: https://scikit-learn.org
