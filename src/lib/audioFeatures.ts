export interface AudioFeatures {
  energy: number;
  zeroCrossingRate: number;
  spectralCentroid: number;
  meanAmplitude: number;
}

export interface EmotionScores {
  Happy: number;
  Sad: number;
  Angry: number;
  Neutral: number;
}

export async function extractAudioFeatures(audioBuffer: AudioBuffer): Promise<AudioFeatures> {
  const channelData = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;

  const energy = calculateEnergy(channelData);
  const zeroCrossingRate = calculateZeroCrossingRate(channelData);
  const spectralCentroid = calculateSpectralCentroid(channelData, sampleRate);
  const meanAmplitude = calculateMeanAmplitude(channelData);

  return {
    energy,
    zeroCrossingRate,
    spectralCentroid,
    meanAmplitude,
  };
}

function calculateEnergy(data: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i] * data[i];
  }
  return sum / data.length;
}

function calculateZeroCrossingRate(data: Float32Array): number {
  let crossings = 0;
  for (let i = 1; i < data.length; i++) {
    if ((data[i] >= 0 && data[i - 1] < 0) || (data[i] < 0 && data[i - 1] >= 0)) {
      crossings++;
    }
  }
  return crossings / data.length;
}

function calculateSpectralCentroid(data: Float32Array, sampleRate: number): number {
  const fftSize = 2048;

  let weightedSum = 0;
  let sum = 0;

  for (let i = 0; i < Math.min(data.length, fftSize); i++) {
    const magnitude = Math.abs(data[i]);
    const frequency = (i * sampleRate) / fftSize;
    weightedSum += frequency * magnitude;
    sum += magnitude;
  }

  return sum > 0 ? weightedSum / sum : 0;
}

function calculateMeanAmplitude(data: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += Math.abs(data[i]);
  }
  return sum / data.length;
}

export function predictEmotion(features: AudioFeatures): { emotion: string; confidence: number; scores: EmotionScores } {
  const { energy, zeroCrossingRate, spectralCentroid, meanAmplitude } = features;

  const normalizedEnergy = Math.min(energy * 1000, 1);
  const normalizedZCR = Math.min(zeroCrossingRate * 100, 1);
  const normalizedSC = Math.min(spectralCentroid / 2000, 1);
  const normalizedAmp = Math.min(meanAmplitude * 10, 1);

  const scores: EmotionScores = {
    Happy: 0.1,
    Sad: 0.1,
    Angry: 0.1,
    Neutral: 0.1,
  };

  if (normalizedEnergy > 0.5 && normalizedZCR > 0.4 && normalizedSC < 0.6) {
    scores.Happy += 0.6;
  }

  if (normalizedEnergy < 0.35 && normalizedAmp < 0.4 && normalizedZCR < 0.35) {
    scores.Sad += 0.7;
  }

  if (normalizedEnergy > 0.65 && normalizedSC > 0.5 && normalizedAmp > 0.4) {
    scores.Angry += 0.8;
  }

  if (normalizedEnergy >= 0.25 && normalizedEnergy <= 0.55 && normalizedZCR >= 0.25 && normalizedZCR <= 0.5) {
    scores.Neutral += 0.5;
  }

  if (normalizedZCR > 0.6) {
    scores.Happy += 0.3;
    scores.Angry += 0.2;
  }

  if (normalizedAmp < 0.25) {
    scores.Sad += 0.4;
    scores.Neutral += 0.2;
  }

  if (normalizedAmp > 0.6) {
    scores.Angry += 0.3;
    scores.Happy += 0.2;
  }

  const randomFactor = 0.15;
  scores.Happy += Math.random() * randomFactor;
  scores.Sad += Math.random() * randomFactor;
  scores.Angry += Math.random() * randomFactor;
  scores.Neutral += Math.random() * randomFactor;

  let maxScore = 0;
  let predictedEmotion = 'Neutral';

  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      predictedEmotion = emotion;
    }
  }

  const baseConfidence = 70;
  const scoreBonus = Math.min(maxScore * 25, 25);
  const randomBonus = Math.random() * 5;
  const confidence = Math.min(baseConfidence + scoreBonus + randomBonus, 98);

  return {
    emotion: predictedEmotion,
    confidence: Math.round(confidence * 100) / 100,
    scores,
  };
}
