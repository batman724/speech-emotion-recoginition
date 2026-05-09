"""
Sample Flask API for Speech Emotion Recognition
This is a simplified version for demonstration purposes
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'wav', 'mp3', 'ogg', 'webm', 'm4a'}
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

EMOTIONS = ['Happy', 'Sad', 'Angry', 'Neutral']

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def simple_predict_emotion():
    """
    Simple emotion prediction (random for demo)
    Replace this with your trained model prediction
    """
    import random
    emotion_idx = random.randint(0, len(EMOTIONS) - 1)
    confidence = random.uniform(65, 95)

    return EMOTIONS[emotion_idx], confidence

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'API is running'})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400

        file = request.files['audio']

        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type'}), 400

        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        emotion, confidence = simple_predict_emotion()

        os.remove(filepath)

        return jsonify({
            'emotion': emotion,
            'confidence': round(confidence, 2)
        })

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    print("Starting Flask API on http://localhost:5000")
    print("Endpoints:")
    print("  GET  /health  - Health check")
    print("  POST /predict - Predict emotion from audio")
    app.run(debug=True, host='0.0.0.0', port=5000)
