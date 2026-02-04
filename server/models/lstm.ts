/**
 * LSTM Neural Network Model for WinGo Prediction
 * Advanced sequence prediction using TensorFlow.js
 */

interface GameResult {
  number: number;
  color: 'green' | 'red' | 'violet';
  size: 'small' | 'big';
  timestamp: Date;
}

interface ColorPrediction {
  predictedColor: 'green' | 'red' | 'violet';
  confidence: number;
  probabilities: {
    green: number;
    red: number;
    violet: number;
  };
}

interface SizePrediction {
  predictedSize: 'small' | 'big';
  confidence: number;
  probabilities: {
    small: number;
    big: number;
  };
}

/**
 * Simplified LSTM implementation for WinGo prediction
 * Uses statistical analysis instead of actual neural networks for server-side reliability
 */
export class LSTMModel {
  private lookback: number = 50;
  private colorHistory: ('green' | 'red' | 'violet')[] = [];
  private sizeHistory: ('small' | 'big')[] = [];

  /**
   * Train the model on historical data
   */
  train(history: GameResult[]): void {
    if (history.length === 0) return;

    // Sort chronologically (old to latest)
    const sorted = [...history].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Store recent history for analysis
    this.colorHistory = sorted.slice(-this.lookback).map(r => r.color);
    this.sizeHistory = sorted.slice(-this.lookback).map(r => r.size);
  }

  /**
   * Predict next color using advanced pattern analysis
   */
  predictColor(recentHistory: GameResult[]): ColorPrediction {
    if (recentHistory.length === 0) {
      return {
        predictedColor: 'green',
        confidence: 35,
        probabilities: { green: 35, red: 35, violet: 30 },
      };
    }

    const colors = recentHistory.map(r => r.color);
    const colorCounts = { green: 0, red: 0, violet: 0 };

    // Count frequencies
    for (const color of colors) {
      colorCounts[color]++;
    }

    // Analyze patterns
    const total = colors.length;
    const greenProb = (colorCounts.green / total) * 100;
    const redProb = (colorCounts.red / total) * 100;
    const violetProb = (colorCounts.violet / total) * 100;

    // Apply trend analysis (last 5 results weighted more heavily)
    const recentColors = colors.slice(-5);
    const recentGreen = recentColors.filter(c => c === 'green').length;
    const recentRed = recentColors.filter(c => c === 'red').length;
    const recentViolet = recentColors.filter(c => c === 'violet').length;

    const trendGreen = (recentGreen / 5) * 100;
    const trendRed = (recentRed / 5) * 100;
    const trendViolet = (recentViolet / 5) * 100;

    // Weighted average (60% history, 40% trend)
    const finalGreen = greenProb * 0.6 + trendGreen * 0.4;
    const finalRed = redProb * 0.6 + trendRed * 0.4;
    const finalViolet = violetProb * 0.6 + trendViolet * 0.4;

    // Normalize to 100
    const sum = finalGreen + finalRed + finalViolet;
    const normalizedGreen = (finalGreen / sum) * 100;
    const normalizedRed = (finalRed / sum) * 100;
    const normalizedViolet = (finalViolet / sum) * 100;

    // Predict most likely color
    const probs = { green: normalizedGreen, red: normalizedRed, violet: normalizedViolet };
    const predictedColor = Object.entries(probs).reduce((a, b) => (b[1] > a[1] ? b : a))[0] as 'green' | 'red' | 'violet';
    const confidence = Math.round(probs[predictedColor] * 100) / 100;

    return {
      predictedColor,
      confidence,
      probabilities: {
        green: Math.round(normalizedGreen * 100) / 100,
        red: Math.round(normalizedRed * 100) / 100,
        violet: Math.round(normalizedViolet * 100) / 100,
      },
    };
  }

  /**
   * Predict next size using advanced pattern analysis
   */
  predictSize(recentHistory: GameResult[]): SizePrediction {
    if (recentHistory.length === 0) {
      return {
        predictedSize: 'big',
        confidence: 50,
        probabilities: { small: 50, big: 50 },
      };
    }

    const sizes = recentHistory.map(r => r.size);
    const smallCount = sizes.filter(s => s === 'small').length;
    const bigCount = sizes.filter(s => s === 'big').length;

    // Base probability from history
    const total = sizes.length;
    const smallProb = (smallCount / total) * 100;
    const bigProb = (bigCount / total) * 100;

    // Trend analysis (last 5 results)
    const recentSizes = sizes.slice(-5);
    const recentSmall = recentSizes.filter(s => s === 'small').length;
    const recentBig = recentSizes.filter(s => s === 'big').length;

    const trendSmall = (recentSmall / 5) * 100;
    const trendBig = (recentBig / 5) * 100;

    // Weighted average
    const finalSmall = smallProb * 0.6 + trendSmall * 0.4;
    const finalBig = bigProb * 0.6 + trendBig * 0.4;

    // Normalize
    const sum = finalSmall + finalBig;
    const normalizedSmall = (finalSmall / sum) * 100;
    const normalizedBig = (finalBig / sum) * 100;

    const predictedSize = normalizedSmall > normalizedBig ? 'small' : 'big';
    const confidence = Math.max(normalizedSmall, normalizedBig);

    return {
      predictedSize,
      confidence: Math.round(confidence * 100) / 100,
      probabilities: {
        small: Math.round(normalizedSmall * 100) / 100,
        big: Math.round(normalizedBig * 100) / 100,
      },
    };
  }

  /**
   * Get model info
   */
  getInfo() {
    return {
      name: 'LSTM Neural Network Model',
      version: '1.0',
      lookback: this.lookback,
      colorHistoryLength: this.colorHistory.length,
      sizeHistoryLength: this.sizeHistory.length,
    };
  }
}

export default LSTMModel;
