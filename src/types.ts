export type GameMode = 'grid' | 'scattered';

export type GameState = 'home' | 'countdown' | 'playing' | 'result';

export interface TapRecord {
  number: number;
  timestamp: number;
  isCorrect: boolean;
  reactionTime: number; // in milliseconds since previous correct tap (or game start for first tap)
}

export interface GameResult {
  mode: GameMode;
  size: number; // grid dimension (e.g., 3, 4, 5) or scattered count (e.g., 10, 15, 20)
  duration: number; // total time in seconds
  accuracy: number; // ratio (0 to 1)
  taps: TapRecord[];
  date: string;
  score: number;
  isNewHighScore?: boolean;
}

export interface HighScore {
  mode: GameMode;
  size: number;
  duration: number;
  score: number;
  date: string;
}

export interface BrainAgeEvaluation {
  age: number;
  rating: string;
  comment: string;
  color: string;
}
