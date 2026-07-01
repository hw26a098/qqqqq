import { useState, useEffect } from 'react';
import { Trophy, Trash2, Award, ShieldAlert } from 'lucide-react';
import { HighScore, GameMode } from '../types';

interface LeaderboardProps {
  onClose?: () => void;
  activeTab?: GameMode;
}

export default function Leaderboard({ onClose, activeTab = 'grid' }: LeaderboardProps) {
  const [highScores, setHighScores] = useState<HighScore[]>([]);
  const [selectedMode, setSelectedMode] = useState<GameMode>(activeTab);
  const [selectedSize, setSelectedSize] = useState<number>(5); // Default size 5 for grid, 15 for scattered

  useEffect(() => {
    // Sync size selection when mode tab changes
    if (selectedMode === 'grid') {
      setSelectedSize(5);
    } else {
      setSelectedSize(15);
    }
  }, [selectedMode]);

  useEffect(() => {
    const scoresJson = localStorage.getItem('number_tap_high_scores');
    if (scoresJson) {
      try {
        setHighScores(JSON.parse(scoresJson));
      } catch (e) {
        console.error('Error parsing high scores', e);
      }
    }
  }, []);

  const clearLeaderboard = () => {
    if (window.confirm('すべてのハイスコアをリセットしますか？この操作は取り消せません。')) {
      localStorage.removeItem('number_tap_high_scores');
      setHighScores([]);
    }
  };

  const filteredScores = highScores
    .filter((score) => score.mode === selectedMode && score.size === selectedSize)
    .sort((a, b) => b.score - a.score) // Sort by score descending (higher is better)
    .slice(0, 5); // Keep top 5

  const getModeLabel = (mode: GameMode, size: number) => {
    if (mode === 'grid') {
      return `${size}×${size} グリッド`;
    } else {
      return `ランダム散布 (${size}個)`;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl max-w-md w-full mx-auto" id="leaderboard-card">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded-xl">
            <Trophy className="w-6 h-6 text-yellow-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-850 dark:text-white">ランキング・記録</h2>
        </div>
        {highScores.length > 0 && (
          <button
            onClick={clearLeaderboard}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all"
            title="記録をクリア"
            id="clear-leaderboard-btn"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tabs for Game Modes */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl mb-4" id="mode-tabs">
        <button
          onClick={() => setSelectedMode('grid')}
          className={`flex-1 py-2 text-sm font-medium rounded-xl transition-all ${
            selectedMode === 'grid'
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
          id="tab-grid"
        >
          周辺視野グリッド
        </button>
        <button
          onClick={() => setSelectedMode('scattered')}
          className={`flex-1 py-2 text-sm font-medium rounded-xl transition-all ${
            selectedMode === 'scattered'
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
          id="tab-scattered"
        >
          スピード散布
        </button>
      </div>

      {/* Subtabs for Sizes */}
      <div className="flex justify-center gap-2 mb-6" id="size-tabs">
        {selectedMode === 'grid' ? (
          <>
            {[3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                  selectedSize === s
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
                id={`grid-size-btn-${s}`}
              >
                {s}×{s} ({s * s}枚)
              </button>
            ))}
          </>
        ) : (
          <>
            {[10, 15, 20].map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                  selectedSize === s
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
                id={`scattered-size-btn-${s}`}
              >
                {s}個
              </button>
            ))}
          </>
        )}
      </div>

      {/* Leaderboard content */}
      <div className="space-y-2 mb-6" id="leaderboard-list">
        {filteredScores.length === 0 ? (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <Award className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-300" />
            <p className="text-sm">まだ記録がありません</p>
            <p className="text-xs mt-1">ゲームをクリアして記録を残しましょう！</p>
          </div>
        ) : (
          filteredScores.map((score, index) => {
            const placeColors = [
              'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-900/30',
              'bg-slate-100 text-slate-700 dark:bg-slate-850 dark:text-slate-300 border-slate-200 dark:border-slate-700',
              'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400 border-orange-200 dark:border-orange-900/30',
            ];
            const defaultPlaceColor = 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-100 dark:border-slate-700';
            const placeStyle = index < 3 ? placeColors[index] : defaultPlaceColor;

            return (
              <div
                key={index}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-all shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 flex items-center justify-center font-bold text-sm rounded-lg border ${placeStyle}`}>
                    {index + 1}
                  </span>
                  <div>
                    <div className="text-xs text-slate-450 dark:text-slate-500">
                      {score.date}
                    </div>
                    <div className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
                      タイム: {score.duration.toFixed(3)}秒
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900 dark:text-white text-md">
                    {score.score.toLocaleString()} <span className="text-[10px] font-normal text-slate-400 dark:text-slate-500">pts</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {onClose && (
        <button
          onClick={onClose}
          className="w-full py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold rounded-2xl hover:bg-slate-800 dark:hover:bg-slate-200 transition-all text-sm shadow-md cursor-pointer"
          id="close-leaderboard-btn"
        >
          閉じる
        </button>
      )}
    </div>
  );
}
