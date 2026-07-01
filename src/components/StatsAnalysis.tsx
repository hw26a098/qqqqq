import { Zap, Award, Timer, Target, Sparkles, TrendingUp, RefreshCw, Trophy, Home } from 'lucide-react';
import { GameResult, TapRecord } from '../types';
import { evaluatePerformance } from '../utils/evaluation';

interface StatsAnalysisProps {
  result: GameResult;
  onRestart: () => void;
  onGoHome: () => void;
}

export default function StatsAnalysis({ result, onRestart, onGoHome }: StatsAnalysisProps) {
  const { mode, size, duration, accuracy, taps, score, isNewHighScore } = result;

  // Calculate stats
  const mistakes = accuracy < 1 ? Math.round((1 - accuracy) * size / accuracy) : 0;
  const correctTaps = taps.filter(t => t.isCorrect);
  
  // Calculate average reaction time for correct taps
  const totalReactionTime = correctTaps.reduce((acc, curr) => acc + curr.reactionTime, 0);
  const avgReactionTime = correctTaps.length > 0 ? (totalReactionTime / correctTaps.length / 1000) : 0;

  // Find fastest and slowest correct taps
  let fastestTap: TapRecord | null = null;
  let slowestTap: TapRecord | null = null;

  if (correctTaps.length > 0) {
    fastestTap = correctTaps.reduce((min, curr) => curr.reactionTime < min.reactionTime ? curr : min, correctTaps[0]);
    slowestTap = correctTaps.reduce((max, curr) => curr.reactionTime > max.reactionTime ? curr : max, correctTaps[0]);
  }

  // Get evaluation
  const evaluation = evaluatePerformance(mode, size, duration, accuracy);

  // SVG Chart Dimensions & Calculations
  const chartWidth = 500;
  const chartHeight = 160;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  // Prepare points for correct taps in order
  const chartData = correctTaps.map((t) => ({
    label: t.number.toString(),
    value: t.reactionTime / 1000, // in seconds
  }));

  // Find max value for scaling the y-axis (minimum 1.5 seconds ceiling)
  const maxSec = chartData.length > 0 ? Math.max(...chartData.map((d) => d.value), 1.5) : 1.5;
  const yCeil = Math.ceil(maxSec * 2) / 2; // Round to nearest 0.5s for neat grids

  // Generate SVG points path
  let pointsPath = '';
  let areaPath = '';
  const points: { x: number; y: number; label: string; value: number }[] = [];

  if (chartData.length > 1) {
    chartData.forEach((d, i) => {
      const x = paddingLeft + (i / (chartData.length - 1)) * graphWidth;
      const y = paddingTop + graphHeight - (d.value / yCeil) * graphHeight;
      points.push({ x, y, label: d.label, value: d.value });

      if (i === 0) {
        pointsPath += `M ${x} ${y}`;
        areaPath += `M ${x} ${paddingTop + graphHeight} L ${x} ${y}`;
      } else {
        // Curve factor for smooth lines
        const prevX = points[i - 1].x;
        const prevY = points[i - 1].y;
        const cpX1 = prevX + (x - prevX) / 2;
        const cpY1 = prevY;
        const cpX2 = prevX + (x - prevX) / 2;
        const cpY2 = y;
        pointsPath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x} ${y}`;
      }
    });
    // Complete the area path for a gradient fill
    if (points.length > 0) {
      const lastPoint = points[points.length - 1];
      areaPath += pointsPath.substring(1) + ` L ${lastPoint.x} ${paddingTop + graphHeight} Z`;
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 px-4 py-2" id="stats-analysis-view">
      {/* High Score Celebration Effect */}
      {isNewHighScore && (
        <div className="relative overflow-hidden bg-gradient-to-r from-yellow-500 to-amber-500 text-white rounded-3xl p-5 text-center shadow-lg border border-yellow-400 animate-pulse flex flex-col items-center justify-center gap-1" id="new-high-score-banner">
          <div className="absolute top-0 right-0 p-8 opacity-15 transform translate-x-4 -translate-y-4">
            <Trophy className="w-32 h-32" />
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-200 fill-yellow-200" />
            <h3 className="font-extrabold uppercase tracking-widest text-sm">NEW HIGH SCORE!</h3>
            <Sparkles className="w-5 h-5 text-yellow-200 fill-yellow-200" />
          </div>
          <p className="text-2xl font-black">ハイスコア更新！</p>
          <p className="text-xs opacity-90 mt-0.5">あなたの自己ベストを上回る素晴らしい反応速度です！</p>
        </div>
      )}

      {/* Main Analysis Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 md:p-8 shadow-xl space-y-6">
        
        {/* Core Evaluation: Brain Age & Grade */}
        <div className="flex flex-col md:flex-row items-center gap-6 justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1 rounded-full uppercase tracking-wider">
                {mode === 'grid' ? `${size}×${size} グリッド` : `散布モード ${size}個`}
              </span>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-1 rounded-full">
                スコア: {score.toLocaleString()} pts
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">認知機能の測定結果</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1">
              {evaluation.comment}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Brain Age Badge */}
            <div className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-slate-800 dark:to-slate-850 rounded-2xl border border-indigo-200/30 w-28 shadow-sm">
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">判定脳年齢</span>
              <span className="text-3xl font-black text-indigo-900 dark:text-indigo-200 mt-1">
                {evaluation.age}<span className="text-xs font-normal">歳</span>
              </span>
            </div>

            {/* Performance Rank */}
            <div className={`flex flex-col items-center justify-center p-4 rounded-2xl border w-28 shadow-sm ${evaluation.color}`}>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">スピード評価</span>
              <span className="text-3xl font-black mt-1 tracking-tight">
                {evaluation.rating}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Metric Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-metric-grid">
          
          <div className="bg-slate-50 dark:bg-slate-850/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1.5">
              <Timer className="w-4 h-4 text-emerald-500" />
              <span>クリアタイム</span>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {duration.toFixed(3)} <span className="text-xs font-normal text-slate-500">秒</span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-850/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>平均反応速度</span>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {avgReactionTime.toFixed(3)} <span className="text-xs font-normal text-slate-500">秒/タップ</span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-850/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1.5">
              <Target className="w-4 h-4 text-rose-500" />
              <span>正解率 (精度)</span>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {(accuracy * 100).toFixed(1)} <span className="text-xs font-normal text-slate-500">%</span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-850/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1.5">
              <Award className="w-4 h-4 text-purple-500" />
              <span>お手付き回数</span>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {mistakes} <span className="text-xs font-normal text-slate-500">回</span>
            </div>
          </div>

        </div>

        {/* Cognitive Pace Chart */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">タップ反応速度の推移 (ペース配分)</h4>
            </div>
            <span className="text-xs text-slate-450 dark:text-slate-500">
              低いほど高速反応
            </span>
          </div>

          {/* SVG Pacing Graph */}
          {chartData.length > 0 ? (
            <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60 overflow-x-auto">
              <div className="min-w-[480px]">
                <svg
                  width="100%"
                  height={chartHeight}
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="mx-auto overflow-visible"
                >
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  {[0, 0.5, 1, 1.5, 2].map((val) => {
                    if (val > yCeil) return null;
                    const y = paddingTop + graphHeight - (val / yCeil) * graphHeight;
                    return (
                      <g key={val} className="opacity-40">
                        <line
                          x1={paddingLeft}
                          y1={y}
                          x2={chartWidth - paddingRight}
                          y2={y}
                          stroke="#cbd5e1"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                        <text
                          x={paddingLeft - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-400 dark:fill-slate-500 font-mono text-[9px]"
                        >
                          {val.toFixed(1)}s
                        </text>
                      </g>
                    );
                  })}

                  {/* Area fill */}
                  {areaPath && (
                    <path d={areaPath} fill="url(#chartGradient)" />
                  )}

                  {/* Line path */}
                  {pointsPath && (
                    <path
                      d={pointsPath}
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Dots on nodes */}
                  {points.map((p, i) => {
                    // Highlight max/min points
                    const isFastest = p.value === (fastestTap?.reactionTime || 0) / 1000;
                    const isSlowest = p.value === (slowestTap?.reactionTime || 0) / 1000;
                    
                    let dotColor = '#4f46e5';
                    let dotRadius = 3;
                    if (isFastest) { dotColor = '#10b981'; dotRadius = 4.5; }
                    else if (isSlowest) { dotColor = '#ef4444'; dotRadius = 4.5; }

                    return (
                      <g key={i}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={dotRadius}
                          fill={dotColor}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                          className="transition-all duration-300"
                        />
                        {/* Label x-axis */}
                        {((chartData.length <= 15) || (i % (size > 15 ? 2 : 1) === 0) || i === chartData.length - 1) && (
                          <text
                            x={p.x}
                            y={chartHeight - 8}
                            textAnchor="middle"
                            className="fill-slate-500 dark:fill-slate-400 font-mono text-[9px]"
                          >
                            {p.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400">推移データなし</p>
          )}

          {/* Quick Graph Analysis Details */}
          <div className="flex flex-wrap justify-between gap-4 text-xs bg-slate-50 dark:bg-slate-850 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/60" id="stats-speed-notes">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white" />
              <span className="text-slate-500 dark:text-slate-400">
                最速タップ:
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {fastestTap ? `${fastestTap.reactionTime / 1000}秒 (数字:${fastestTap.number})` : '-'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 bg-rose-500 rounded-full border border-white" />
              <span className="text-slate-500 dark:text-slate-400">
                最遅タップ:
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {slowestTap ? `${slowestTap.reactionTime / 1000}秒 (数字:${slowestTap.number})` : '-'}
              </span>
            </div>
            <div className="text-slate-450 dark:text-slate-500">
              ※最遅タップは「判断の迷い」が大きかった部分です。
            </div>
          </div>
        </div>

        {/* Judgment and Reflex breakdown */}
        <div className="p-4 bg-indigo-50/40 dark:bg-indigo-950/10 rounded-2xl border border-indigo-100/30 text-xs space-y-2 text-indigo-950/80 dark:text-indigo-200/80">
          <h5 className="font-bold flex items-center gap-1.5 text-indigo-900 dark:text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            認知スピード向上へのアドバイス
          </h5>
          <p className="leading-relaxed">
            {mistakes > 0 ? (
              <span>
                お手付きが {mistakes} 回ありました。<strong>判断力 (正確性)</strong> が高まると、脳内の迷いシグナルが減り、実質的なタップ速度がさらに向上します。視野を広く保ち、次に押す数字をあらかじめ「ぼんやり」見張っておくことがコツです。
              </span>
            ) : (
              <span>
                ミスなし(正解率100%)の完璧なプレイでした！<strong>判断力は非常に高い水準</strong>にあります。さらにスピードを高めるためには、数字をタップする瞬間に、視線をすでに次のターゲット(＋1の数字)に移す「周辺視野の先行サーチ」を意識してみましょう。
              </span>
            )}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 py-4 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold rounded-2xl shadow-lg transition-all text-sm cursor-pointer"
            id="retry-game-btn"
          >
            <RefreshCw className="w-4 h-4 animate-hover" />
            もう一度挑戦
          </button>
          <button
            onClick={onGoHome}
            className="flex items-center justify-center gap-2 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold rounded-2xl shadow-sm transition-all text-sm cursor-pointer"
            id="gohome-btn"
          >
            <Home className="w-4 h-4" />
            ホームに戻る
          </button>
        </div>

      </div>
    </div>
  );
}
