/**
 * Markov Chain Model for WinGo Prediction
 * Lightweight pattern-based prediction using state transitions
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

export class MarkovChainModel {
  private colorTransitions: Map<string, Map<string, number>> = new Map();
  private sizeTransitions: Map<string, Map<string, number>> = new Map();
  private lookback: number = 10;
  private smoothing: number = 0.1;

  /**
   * Train the model on historical data
   */
  train(history: GameResult[]): void {
    if (history.length < 2) return;

    // Sort chronologically (old to latest)
    const sorted = [...history].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Build color transition matrix
    for (let i = 0; i < sorted.length - 1; i++) {
      const window = sorted.slice(Math.max(0, i - this.lookback), i + 1);
      const state = window.map(r => r.color).join('|');
      const nextColor = sorted[i + 1].color;

      if (!this.colorTransitions.has(state)) {
        this.colorTransitions.set(state, new Map());
      }
      const transitions = this.colorTransitions.get(state)!;
      transitions.set(nextColor, (transitions.get(nextColor) || 0) + 1);
    }

    // Build size transition matrix
    for (let i = 0; i < sorted.length - 1; i++) {
      const window = sorted.slice(Math.max(0, i - this.lookback), i + 1);
      const state = window.map(r => r.size).join('|');
      const nextSize = sorted[i + 1].size;

      if (!this.sizeTransitions.has(state)) {
        this.sizeTransitions.set(state, new Map());
      }
      const transitions = this.sizeTransitions.get(state)!;
      transitions.set(nextSize, (transitions.get(nextSize) || 0) + 1);
    }
  }

  /**
   * Predict next color based on recent history
   */
  predictColor(recentHistory: GameResult[]): ColorPrediction {
    if (recentHistory.length === 0) {
      return {
        predictedColor: 'green',
        confidence: 33.33,
        probabilities: { green: 33.33, red: 33.33, violet: 33.33 },
      };
    }

    const window = recentHistory.slice(-this.lookback);
    const state = window.map(r => r.color).join('|');
    const transitions = this.colorTransitions.get(state);

    if (!transitions || transitions.size === 0) {
      // Fallback to uniform distribution
      return {
        predictedColor: 'green',
        confidence: 33.33,
        probabilities: { green: 33.33, red: 33.33, violet: 33.33 },
      };
    }

    // Calculate probabilities with Laplace smoothing
    const total = Array.from(transitions.values()).reduce((a, b) => a + b, 0);
    const colors: ('green' | 'red' | 'violet')[] = ['green', 'red', 'violet'];
    const probs: Record<'green' | 'red' | 'violet', number> = {
      green: 0,
      red: 0,
      violet: 0,
    };

    for (const color of colors) {
      const count = transitions.get(color) || 0;
      probs[color] = ((count + this.smoothing) / (total + this.smoothing * 3)) * 100;
    }

    const predictedColor = Object.entries(probs).reduce((a, b) => (b[1] > a[1] ? b : a))[0] as 'green' | 'red' | 'violet';
    const confidence = Math.round(probs[predictedColor] * 100) / 100;

    return {
      predictedColor,
      confidence,
      probabilities: {
        green: Math.round(probs.green * 100) / 100,
        red: Math.round(probs.red * 100) / 100,
        violet: Math.round(probs.violet * 100) / 100,
      },
    };
  }

  /**
   * Predict next size based on recent history
   */
  predictSize(recentHistory: GameResult[]): SizePrediction {
    if (recentHistory.length === 0) {
      return {
        predictedSize: 'big',
        confidence: 50,
        probabilities: { small: 50, big: 50 },
      };
    }

    const window = recentHistory.slice(-this.lookback);
    const state = window.map(r => r.size).join('|');
    const transitions = this.sizeTransitions.get(state);

    if (!transitions || transitions.size === 0) {
      return {
        predictedSize: 'big',
        confidence: 50,
        probabilities: { small: 50, big: 50 },
      };
    }

    // Calculate probabilities with Laplace smoothing
    const total = Array.from(transitions.values()).reduce((a, b) => a + b, 0);
    const smallCount = transitions.get('small') || 0;
    const bigCount = transitions.get('big') || 0;

    const smallProb = ((smallCount + this.smoothing) / (total + this.smoothing * 2)) * 100;
    const bigProb = ((bigCount + this.smoothing) / (total + this.smoothing * 2)) * 100;

    const predictedSize = smallProb > bigProb ? 'small' : 'big';
    const confidence = Math.max(smallProb, bigProb);

    return {
      predictedSize,
      confidence: Math.round(confidence * 100) / 100,
      probabilities: {
        small: Math.round(smallProb * 100) / 100,
        big: Math.round(bigProb * 100) / 100,
      },
    };
  }

  /**
   * Get model info
   */
  getInfo() {
    return {
      name: 'Markov Chain Model',
      version: '1.0',
      lookback: this.lookback,
      colorStates: this.colorTransitions.size,
      sizeStates: this.sizeTransitions.size,
    };
  }
}

export default MarkovChainModel;
