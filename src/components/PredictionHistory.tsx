import { useEffect, useState } from 'react';
import { History, TrendingUp } from 'lucide-react';
import { supabase, Prediction, EmotionScores } from '../lib/supabase';

const emotionConfig: Record<string, { emoji: string; color: string; bgColor: string; barColor: string }> = {
  Happy: { emoji: '😊', color: 'text-amber-600', bgColor: 'bg-amber-50', barColor: 'bg-amber-400' },
  Sad: { emoji: '😢', color: 'text-blue-600', bgColor: 'bg-blue-50', barColor: 'bg-blue-400' },
  Angry: { emoji: '😠', color: 'text-red-600', bgColor: 'bg-red-50', barColor: 'bg-red-400' },
  Neutral: { emoji: '😐', color: 'text-slate-600', bgColor: 'bg-slate-50', barColor: 'bg-slate-400' },
};

function getScorePercentage(score: number): number {
  return Math.round(score * 100);
}

function EmotionBar({ emotion, score }: { emotion: string; score: number }) {
  const config = emotionConfig[emotion] || emotionConfig.Neutral;
  const percentage = getScorePercentage(score);

  return (
    <div className="flex items-center gap-3 min-w-[180px]">
      <span className="text-lg w-6 text-center">{config.emoji}</span>
      <span className={`text-sm font-medium w-14 ${config.color}`}>{emotion}</span>
      <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${config.barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-slate-700 w-12 text-right">{percentage}%</span>
    </div>
  );
}

function EmotionBreakdown({ scores }: { scores: EmotionScores }) {
  const sortedEmotions = Object.entries(scores).sort(([, a], [, b]) => b - a);

  return (
    <div className="space-y-2 py-2">
      {sortedEmotions.map(([emotion, score]) => (
        <EmotionBar key={emotion} emotion={emotion} score={score} />
      ))}
    </div>
  );
}

export function PredictionHistory() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchPredictions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('predictions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Error fetching predictions:', error);
    } else {
      setPredictions(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-100 border-t-teal-500 mx-auto"></div>
      </div>
    );
  }

  if (predictions.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <p>No predictions yet. Start by recording or uploading audio!</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h3 className="text-2xl font-bold mb-6 flex items-center text-slate-800">
        <History className="w-6 h-6 mr-2 text-teal-500" />
        Recent Predictions
      </h3>
      <div className="space-y-4">
        {predictions.map((prediction, index) => {
          const config = emotionConfig[prediction.emotion] || emotionConfig.Neutral;
          const isExpanded = expandedId === prediction.id;
          const hasScores = prediction.emotion_scores && Object.keys(prediction.emotion_scores).length > 0;

          return (
            <div
              key={prediction.id}
              className={`rounded-xl border-2 transition-all duration-300 animate-fade-in overflow-hidden ${
                isExpanded ? `${config.bgColor} border-opacity-60 shadow-lg` : 'border-slate-100 hover:border-slate-200 shadow-sm'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className="flex items-center justify-between px-5 py-4 cursor-pointer select-none"
                onClick={() => setExpandedId(isExpanded ? null : prediction.id)}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{config.emoji}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-lg font-bold ${config.color}`}>{prediction.emotion}</span>
                      <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {prediction.confidence.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-sm text-slate-400 mt-0.5">
                      {prediction.audio_filename}
                      {prediction.audio_duration ? ` - ${prediction.audio_duration.toFixed(1)}s` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-400">{formatDate(prediction.created_at)}</span>
                  {hasScores && (
                    <TrendingUp
                      className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </div>
              </div>

              {isExpanded && hasScores && prediction.emotion_scores && (
                <div className="px-5 pb-4 border-t border-slate-100">
                  <div className="pt-3">
                    <h4 className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide">
                      Emotion Breakdown
                    </h4>
                    <EmotionBreakdown scores={prediction.emotion_scores} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
