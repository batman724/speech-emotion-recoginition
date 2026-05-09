import { useState } from 'react';
import { Brain, Mic, Upload, Activity } from 'lucide-react';
import { AudioRecorder } from './components/AudioRecorder';
import { AudioUploader } from './components/AudioUploader';
import { EmotionResult } from './components/EmotionResult';
import { PredictionHistory } from './components/PredictionHistory';
import { extractAudioFeatures, predictEmotion, EmotionScores } from './lib/audioFeatures';
import { supabase } from './lib/supabase';

interface PredictionResult {
  emotion: string;
  confidence: number;
  scores: EmotionScores;
}

function App() {
  const [currentPrediction, setCurrentPrediction] = useState<PredictionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [historyKey, setHistoryKey] = useState(0);

  const processAudioFile = async (file: File, duration?: number) => {
    setIsProcessing(true);
    setCurrentPrediction(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioContext = new AudioContext();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      const features = await extractAudioFeatures(audioBuffer);
      const prediction = predictEmotion(features);

      setCurrentPrediction(prediction);

      const actualDuration = duration || audioBuffer.duration;

      const { error } = await supabase.from('predictions').insert({
        audio_filename: file.name,
        emotion: prediction.emotion,
        confidence: prediction.confidence,
        emotion_scores: prediction.scores,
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

  const handleRecordingComplete = (audioBlob: Blob, duration: number) => {
    const file = new File([audioBlob], `recording_${Date.now()}.webm`, {
      type: 'audio/webm',
    });
    processAudioFile(file, duration);
  };

  const handleFileSelected = (file: File) => {
    processAudioFile(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-teal-50">
      <div className="container mx-auto px-4 py-8 sm:py-12">
        <header className="text-center mb-10 sm:mb-14 animate-fade-in">
          <div className="inline-flex items-center justify-center mb-5 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-blue-100">
            <Brain className="w-5 h-5 text-teal-600 mr-2" />
            <span className="text-sm font-medium text-teal-700 tracking-wide uppercase">AI-Powered Analysis</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-slate-800 via-blue-800 to-teal-700 bg-clip-text text-transparent leading-tight">
            Speech Emotion Recognition
          </h1>
          <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto mt-4 leading-relaxed">
            Analyze emotions in speech using advanced AI. Upload an audio file or record your voice to detect emotions like Happy, Sad, Angry, or Neutral.
          </p>
        </header>

        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl shadow-blue-100/50 border border-blue-50 p-6 sm:p-8 mb-8">
            <div className="flex items-center justify-center mb-8">
              <Activity className="w-7 h-7 text-teal-500 mr-2" />
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">Analyze Audio</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-red-50 to-orange-50 rounded-xl border-2 border-red-100 hover:border-red-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4 group-hover:bg-red-200 transition-colors">
                  <Mic className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-lg font-semibold mb-4 text-slate-700">Record Voice</h3>
                <AudioRecorder onRecordingComplete={handleRecordingComplete} />
              </div>

              <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-100 hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                  <Upload className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="text-lg font-semibold mb-4 text-slate-700">Upload Audio</h3>
                <AudioUploader onFileSelected={handleFileSelected} />
              </div>
            </div>

            {isProcessing && (
              <div className="text-center py-10">
                <div className="relative inline-block">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-100 border-t-teal-500"></div>
                </div>
                <p className="text-lg text-slate-500 font-medium mt-4">Analyzing audio...</p>
                <p className="text-sm text-slate-400 mt-1">Extracting features and predicting emotion</p>
              </div>
            )}

            {currentPrediction && !isProcessing && (
              <div className="mt-8 animate-fade-in">
                <h3 className="text-2xl font-bold text-center mb-6 text-slate-800">
                  Detection Result
                </h3>
                <EmotionResult
                  emotion={currentPrediction.emotion}
                  confidence={currentPrediction.confidence}
                  scores={currentPrediction.scores}
                />
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-blue-100/50 border border-blue-50 p-6 sm:p-8">
            <PredictionHistory key={historyKey} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
