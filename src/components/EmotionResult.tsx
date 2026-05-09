import { EmotionScores } from '../lib/supabase';

interface EmotionResultProps {
  emotion: string;
  confidence: number;
  scores?: EmotionScores;
}

const emotionConfig: Record<string, { emoji: string; gradient: string; textColor: string; barColor: string; bgColor: string }> = {
  Happy: { emoji: '😊', gradient: 'from-amber-400 to-orange-400', textColor: 'text-amber-700', barColor: 'bg-amber-400', bgColor: 'bg-amber-50' },
  Sad: { emoji: '😢', gradient: 'from-blue-400 to-blue-600', textColor: 'text-blue-700', barColor: 'bg-blue-400', bgColor: 'bg-blue-50' },
  Angry: { emoji: '😠', gradient: 'from-red-400 to-red-600', textColor: 'text-red-700', barColor: 'bg-red-400', bgColor: 'bg-red-50' },
  Neutral: { emoji: '😐', gradient: 'from-slate-400 to-slate-600', textColor: 'text-slate-700', barColor: 'bg-slate-400', bgColor: 'bg-slate-50' },
};

function EmotionBar({ emotion, score, isWinner }: { emotion: string; score: number; isWinner: boolean }) {
  const config = emotionConfig[emotion] || emotionConfig.Neutral;
  const percentage = Math.round(score * 100);

  return (
    <div className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-all ${isWinner ? config.bgColor : ''}`}>
      <span className="text-xl w-7 text-center">{config.emoji}</span>
      <span className={`text-sm font-semibold w-16 ${isWinner ? config.textColor : 'text-slate-500'}`}>{emotion}</span>
      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${config.barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className={`text-sm font-bold w-14 text-right ${isWinner ? config.textColor : 'text-slate-500'}`}>{percentage}%</span>
    </div>
  );
}

export function EmotionResult({ emotion, confidence, scores }: EmotionResultProps) {
  const config = emotionConfig[emotion] || emotionConfig.Neutral;
  const hasScores = scores && Object.keys(scores).length > 0;

  return (
    <div className="w-full max-w-lg mx-auto animate-fade-in">
      <div className={`bg-gradient-to-br ${config.gradient} rounded-2xl p-8 shadow-2xl transform transition-all hover:scale-[1.02]`}>
        <div className="text-center">
          <div className="text-7xl sm:text-8xl mb-3 animate-bounce-slow">{config.emoji}</div>
          <h3 className="text-3xl sm:text-4xl font-bold text-white mb-1">{emotion}</h3>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/80 font-medium text-sm">Confidence</span>
              <span className="text-white font-bold text-lg">{confidence.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden backdrop-blur-sm">
              <div
                className="bg-white h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${confidence}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {hasScores && (
        <div className="mt-6 bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Emotion Breakdown</h4>
          <div className="space-y-1">
            {Object.entries(scores!)
              .sort(([, a], [, b]) => b - a)
              .map(([emo, score]) => (
                <EmotionBar
                  key={emo}
                  emotion={emo}
                  score={score}
                  isWinner={emo === emotion}
                />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
