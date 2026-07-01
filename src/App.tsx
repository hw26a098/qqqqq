import { useState, useEffect } from 'react';
import { Play, Trophy, Sparkles, Brain, Info, Volume2, VolumeX, ArrowRight, Zap, Eye, ChevronRight } from 'lucide-react';
import { GameMode, GameState, GameResult, HighScore } from './types';
import { playCountdown, playStart, playSuccess } from './utils/audio';
import GameGrid from './components/GameGrid';
import GameScattered from './components/GameScattered';
import StatsAnalysis from './components/StatsAnalysis';
import Leaderboard from './components/Leaderboard';

export default function App() {
  // Game Configuration State
  const [mode, setMode] = useState<GameMode>('grid');
  const [gridSize, setGridSize] = useState<number>(5); // 3x3, 4x4, 5x5
  const [scatterCount, setScatterCount] = useState<number>(15); // 10, 15, 20

  // Gameplay Flow State
  const [gameState, setGameState] = useState<GameState>('home');
  const [countdown, setCountdown] = useState<number>(3);
  const [activeResult, setActiveResult] = useState<GameResult | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Load sound settings from localStorage
  useEffect(() => {
    const savedSound = localStorage.getItem('number_tap_sound_enabled');
    if (savedSound !== null) {
      setSoundEnabled(savedSound === 'true');
    }
  }, []);

  const toggleSound = () => {
    const newVal = !soundEnabled;
    setSoundEnabled(newVal);
    localStorage.setItem('number_tap_sound_enabled', String(newVal));
  };

  // Start the game flow
  const handleStartGame = () => {
    setGameState('countdown');
    setCountdown(3);
    setShowLeaderboard(false);

    if (soundEnabled) playCountdown();

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(interval);
          setGameState('playing');
          if (soundEnabled) playStart();
          return 0;
        }
        if (soundEnabled) playCountdown();
        return prev - 1;
      });
    }, 1000);
  };

  // Process game clear result
  const handleGameFinish = (rawResult: GameResult) => {
    if (soundEnabled) playSuccess();

    // Load and update high scores
    const scoresJson = localStorage.getItem('number_tap_high_scores');
    let highScores: HighScore[] = [];
    if (scoresJson) {
      try {
        highScores = JSON.parse(scoresJson);
      } catch (e) {
        console.error('Error parsing high scores', e);
      }
    }

    // Determine if this is a high score for the current mode & size
    const matchingScores = highScores.filter(
      (s) => s.mode === rawResult.mode && s.size === rawResult.size
    );
    const bestScore = matchingScores.length > 0 ? Math.max(...matchingScores.map((s) => s.score)) : 0;
    const isNewHigh = rawResult.score > bestScore || matchingScores.length === 0;

    // Save score
    const newScoreRecord: HighScore = {
      mode: rawResult.mode,
      size: rawResult.size,
      duration: rawResult.duration,
      score: rawResult.score,
      date: rawResult.date,
    };
    highScores.push(newScoreRecord);
    localStorage.setItem('number_tap_high_scores', JSON.stringify(highScores));

    // Transition to results state with final enrichment
    setActiveResult({
      ...rawResult,
      isNewHighScore: isNewHigh,
    });
    setGameState('result');
  };

  const handleQuitGame = () => {
    setGameState('home');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* Dynamic Header */}
      <header className="w-full max-w-4xl mx-auto px-4 py-2 sm:py-3 flex justify-between items-center z-10">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setGameState('home')}>
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-200 dark:shadow-none">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <span className="font-extrabold text-slate-800 dark:text-white tracking-tight text-lg">
            数字順タップゲーム
          </span>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-2">
          {/* Mute Button */}
          <button
            onClick={toggleSound}
            className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all text-slate-500 hover:text-indigo-500 shadow-xs cursor-pointer"
            title={soundEnabled ? '音声をミュート' : '音声を有効化'}
            id="sound-toggle-btn"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-rose-500" />}
          </button>

          {/* Quick Leaderboard Toggle on Home */}
          {gameState === 'home' && (
            <button
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className={`p-2 rounded-xl border font-semibold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                showLeaderboard
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-950/20 dark:border-indigo-900/30'
                  : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80'
              }`}
              id="leaderboard-toggle-btn"
            >
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="hidden sm:inline">ハイスコア</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col justify-center items-center py-2 sm:py-4">
        
        {/* State 1: Home Dashboard */}
        {gameState === 'home' && (
          <div className="w-full max-w-4xl px-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start" id="home-view">
            
            <div className={`space-y-4 ${showLeaderboard ? 'md:col-span-7 lg:col-span-8' : 'md:col-span-12 lg:col-span-12'} transition-all`}>

              {/* Game Setup Controls */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-5 shadow-md space-y-4">
                <h3 className="font-extrabold text-md text-slate-800 dark:text-white flex items-center gap-2">
                  <Play className="w-4.5 h-4.5 text-indigo-600 fill-indigo-600" />
                  ゲームモード選択
                </h3>

                {/* Grid Mode / Scattered Mode dual card selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {/* Mode CARD A: Schulte Grid */}
                  <div
                    onClick={() => setMode('grid')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between h-32 ${
                      mode === 'grid'
                        ? 'border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/10 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-slate-300'
                    }`}
                    id="select-mode-grid"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1.5">
                        <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950 rounded-lg">
                          <Eye className="w-4.5 h-4.5 text-indigo-600" />
                        </div>
                        <input
                          type="radio"
                          name="gameMode"
                          checked={mode === 'grid'}
                          onChange={() => setMode('grid')}
                          className="text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">周辺視野グリッド</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-normal">
                        整列されたグリッドから数字を探します。視野を広げて素早くタップ！
                      </p>
                    </div>
                  </div>

                  {/* Mode CARD B: Scattered Mode */}
                  <div
                    onClick={() => setMode('scattered')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between h-32 ${
                      mode === 'scattered'
                        ? 'border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/10 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-slate-300'
                    }`}
                    id="select-mode-scattered"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1.5">
                        <div className="p-1.5 bg-amber-50 dark:bg-amber-950 rounded-lg">
                          <Zap className="w-4.5 h-4.5 text-amber-500" />
                        </div>
                        <input
                          type="radio"
                          name="gameMode"
                          checked={mode === 'scattered'}
                          onChange={() => setMode('scattered')}
                          className="text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">スピード散布</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-normal">
                        ランダムに散りばめられた数字。位置を素早く脳内マッピングして追う！
                      </p>
                    </div>
                  </div>

                </div>

                {/* Sub Configurations based on chosen Mode */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-850/50 border border-slate-100 dark:border-slate-800/80 rounded-2xl space-y-2.5 animate-fade-in" id="mode-size-config">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">難易度・出現数</span>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {mode === 'grid' ? `${gridSize} × ${gridSize} (${gridSize * gridSize}枚)` : `${scatterCount}個の数字`}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    {mode === 'grid' ? (
                      <>
                        {[3, 4, 5].map((s) => (
                          <button
                            key={s}
                            onClick={() => setGridSize(s)}
                            className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                              gridSize === s
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                            id={`setup-grid-size-${s}`}
                          >
                            {s} × {s}
                          </button>
                        ))}
                      </>
                    ) : (
                      <>
                        {[10, 15, 20].map((c) => (
                          <button
                            key={c}
                            onClick={() => setScatterCount(c)}
                            className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                              scatterCount === c
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                            id={`setup-scatter-count-${c}`}
                          >
                            {c}個
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                </div>

                {/* Action CTA Button */}
                <button
                  onClick={handleStartGame}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-98 text-white font-extrabold rounded-2xl shadow-md shadow-indigo-200 dark:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                  id="start-game-cta"
                >
                  <Play className="w-4 h-4 fill-current" />
                  測定テストを開始する
                  <ArrowRight className="w-4 h-4" />
                </button>

              </div>

            </div>

            {/* Sidebar Column: Leaderboard (If active) */}
            {showLeaderboard && (
              <div className="md:col-span-5 lg:col-span-4 animate-slide-in">
                <Leaderboard activeTab={mode} onClose={() => setShowLeaderboard(false)} />
              </div>
            )}

          </div>
        )}

        {/* State 2: Full-screen Countdown */}
        {gameState === 'countdown' && (
          <div className="flex flex-col items-center justify-center space-y-6 h-96 select-none" id="countdown-view">
            <span className="text-[10px] font-bold text-indigo-500 tracking-widest uppercase">GET READY</span>
            <div className="w-36 h-36 flex items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/30 shadow-lg scale-up">
              <span className="text-7xl font-black text-indigo-600 dark:text-indigo-400 font-mono">
                {countdown}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">画面を広く見てお待ちください</p>
          </div>
        )}

        {/* State 3: Active Gameplay */}
        {gameState === 'playing' && (
          <div className="w-full" id="gameplay-view">
            {mode === 'grid' ? (
              <GameGrid
                size={gridSize}
                onFinish={handleGameFinish}
                onQuit={handleQuitGame}
              />
            ) : (
              <GameScattered
                count={scatterCount}
                onFinish={handleGameFinish}
                onQuit={handleQuitGame}
              />
            )}
          </div>
        )}

        {/* State 4: Post-game Performance Stats Analysis */}
        {gameState === 'result' && activeResult && (
          <StatsAnalysis
            result={activeResult}
            onRestart={handleStartGame}
            onGoHome={() => setGameState('home')}
          />
        )}

      </main>

      {/* Beautiful humble Footer */}
      <footer className="w-full text-center py-6 text-xs text-slate-400 dark:text-slate-600 border-t border-slate-100 dark:border-slate-900">
        <p>© 2026 数字順タップゲーム. 脳活性・周辺視野トレーニングツール.</p>
      </footer>

      {/* Global CSS Injectable classes for Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(12px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes scaleUp {
          from { transform: scale(0.8); opacity: 0.5; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.25s ease-out forwards;
        }
        .animate-slide-in {
          animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .scale-up {
          animation: scaleUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .animate-hover:hover {
          transform: rotate(30deg);
        }
      `}</style>
    </div>
  );
}
