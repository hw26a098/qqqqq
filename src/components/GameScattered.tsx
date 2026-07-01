import { useState, useEffect, useRef } from 'react';
import { playTapCorrect, playTapIncorrect } from '../utils/audio';
import { TapRecord, GameResult } from '../types';

interface GameScatteredProps {
  count: number; // 10, 15, or 20
  onFinish: (result: GameResult) => void;
  onQuit: () => void;
}

interface FloatingCell {
  id: string;
  number: number;
  tapped: boolean;
  x: number; // left percentage (e.g., 8 to 92)
  y: number; // top percentage (e.g., 8 to 92)
}

export default function GameScattered({ count, onFinish, onQuit }: GameScatteredProps) {
  const [cells, setCells] = useState<FloatingCell[]>([]);
  const [nextExpected, setNextExpected] = useState<number>(1);
  const [mistakesCount, setMistakesCount] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [wrongCellId, setWrongCellId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);

  // References
  const startTimeRef = useRef<number>(0);
  const prevTapTimeRef = useRef<number>(0);
  const tapRecordsRef = useRef<TapRecord[]>([]);
  const timerRef = useRef<number | null>(null);
  const lastCorrectTapTimeRef = useRef<number>(0); // for showing hint if they get stuck

  // Overlap prevention position generator
  const generateNonOverlappingPositions = (numCount: number): { x: number; y: number }[] => {
    const positions: { x: number; y: number }[] = [];
    const minDistance = numCount <= 10 ? 16 : numCount <= 15 ? 13 : 11; // Adaptive minimum percentage distance between items

    for (let i = 0; i < numCount; i++) {
      let found = false;
      let attempts = 0;
      let bestX = 50;
      let bestY = 50;

      while (!found && attempts < 150) {
        // Keep within 10% to 90% to avoid clipping boundaries
        const x = Math.random() * 80 + 10;
        const y = Math.random() * 78 + 11;

        // Check distance to all existing positions
        let tooClose = false;
        for (const pos of positions) {
          const dist = Math.sqrt(Math.pow(pos.x - x, 2) + Math.pow(pos.y - y, 2));
          if (dist < minDistance) {
            tooClose = true;
            break;
          }
        }

        if (!tooClose) {
          bestX = x;
          bestY = y;
          found = true;
        }
        attempts++;
      }

      positions.push({ x: bestX, y: bestY });
    }

    return positions;
  };

  // Setup game
  useEffect(() => {
    const positions = generateNonOverlappingPositions(count);
    const generatedCells: FloatingCell[] = Array.from({ length: count }, (_, i) => {
      const num = i + 1;
      return {
        id: `scatter-${num}`,
        number: num,
        tapped: false,
        x: positions[i].x,
        y: positions[i].y,
      };
    });

    setCells(generatedCells);

    const now = performance.now();
    startTimeRef.current = now;
    prevTapTimeRef.current = now;
    lastCorrectTapTimeRef.current = now;

    // Tick Stopwatch & Hint Check
    const tick = () => {
      const curTime = performance.now();
      setElapsedTime((curTime - startTimeRef.current) / 1000);

      // Show hint if user is stuck for more than 3 seconds
      if (curTime - lastCorrectTapTimeRef.current > 3000) {
        setShowHint(true);
      } else {
        setShowHint(false);
      }

      timerRef.current = requestAnimationFrame(tick);
    };
    timerRef.current = requestAnimationFrame(tick);

    return () => {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
      }
    };
  }, [count]);

  const handleCellClick = (cell: FloatingCell) => {
    if (cell.tapped) return;

    const now = performance.now();
    const reactionTime = now - prevTapTimeRef.current;

    if (cell.number === nextExpected) {
      // Correct!
      playTapCorrect(nextExpected - 1, count);
      setShowHint(false);
      lastCorrectTapTimeRef.current = now;

      // Log record
      const record: TapRecord = {
        number: cell.number,
        timestamp: now,
        isCorrect: true,
        reactionTime: reactionTime,
      };
      tapRecordsRef.current.push(record);
      prevTapTimeRef.current = now;

      // Update tapped state
      setCells((prev) =>
        prev.map((c) => (c.id === cell.id ? { ...c, tapped: true } : c))
      );

      const nextVal = nextExpected + 1;
      if (nextExpected === count) {
        // Complete!
        if (timerRef.current) {
          cancelAnimationFrame(timerRef.current);
        }
        const totalDuration = (now - startTimeRef.current) / 1000;
        
        // Accuracy
        const totalTaps = tapRecordsRef.current.length;
        const accuracy = totalTaps > 0 ? count / totalTaps : 1;

        // Score formula: (Base scale / time) * accuracy^2
        const baseScore = count * 1000;
        const finalScore = Math.round((baseScore / totalDuration) * Math.pow(accuracy, 2));

        onFinish({
          mode: 'scattered',
          size: count,
          duration: totalDuration,
          accuracy,
          taps: tapRecordsRef.current,
          date: new Date().toLocaleDateString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }),
          score: finalScore,
        });
      } else {
        setNextExpected(nextVal);
      }
    } else {
      // Wrong tap
      playTapIncorrect();
      setMistakesCount((m) => m + 1);

      // Flash wrong item
      setWrongCellId(cell.id);
      setTimeout(() => setWrongCellId(null), 300);

      const record: TapRecord = {
        number: cell.number,
        timestamp: now,
        isCorrect: false,
        reactionTime: reactionTime,
      };
      tapRecordsRef.current.push(record);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center space-y-3 px-4" id="game-scattered-playing">
      
      {/* HUD Bar */}
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-3 flex justify-between items-center shadow-md">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            ターゲット
          </span>
          <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">
            {nextExpected <= count ? nextExpected : 'CLEAR'}
          </span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            経過時間
          </span>
          <span className="text-xl font-mono font-bold text-slate-800 dark:text-white">
            {elapsedTime.toFixed(2)}<span className="text-xs font-normal text-slate-400 ml-0.5">s</span>
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            お手付き
          </span>
          <span className={`text-xl font-bold ${mistakesCount > 0 ? 'text-rose-500' : 'text-slate-500'}`}>
            {mistakesCount}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden border border-slate-200/20 shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-300"
          style={{ width: `${((nextExpected - 1) / count) * 100}%` }}
        />
      </div>

      {/* Scattered Canvas */}
      <div className="w-full max-w-[340px] sm:max-w-[420px] aspect-[4/3] bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150 dark:border-slate-800/80 shadow-inner relative overflow-hidden" id="scattered-canvas">
        {cells.map((cell) => {
          const isTarget = cell.number === nextExpected;
          const isWrong = wrongCellId === cell.id;
          const isStuck = isTarget && showHint;

          return (
            <button
              key={cell.id}
              onClick={() => handleCellClick(cell)}
              disabled={cell.tapped}
              style={{
                left: `${cell.x}%`,
                top: `${cell.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`
                absolute w-10 h-10 sm:w-12 sm:h-12 rounded-full font-extrabold flex items-center justify-center select-none text-sm sm:text-base transition-all duration-200 shadow-sm cursor-pointer
                ${
                  cell.tapped
                    ? 'scale-0 opacity-0 pointer-events-none text-transparent border-transparent'
                    : isWrong
                    ? 'bg-rose-500 border border-rose-600 text-white animate-shake scale-95'
                    : isStuck
                    ? 'bg-indigo-600 border-2 border-indigo-300 text-white scale-110 shadow-lg shadow-indigo-500/50 animate-ping-subtle'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/10 dark:border-slate-850 text-slate-800 dark:text-slate-100 active:scale-95 hover:border-indigo-400'
                }
              `}
              id={`scattered-cell-${cell.number}`}
            >
              {cell.number}
            </button>
          );
        })}

        {/* Dynamic Hint banner */}
        {showHint && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-indigo-500/90 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md backdrop-blur-xs flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
            ヒント: {nextExpected} は点滅しています
          </div>
        )}
      </div>



      {/* Styles for shake and custom pulse */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translate(-50%, -50%) translateX(0); }
          20%, 60% { transform: translate(-50%, -50%) translateX(-4px); }
          40%, 80% { transform: translate(-50%, -50%) translateX(4px); }
        }
        @keyframes ping-subtle {
          0%, 100% { transform: translate(-50%, -50%) scale(1.1); box-shadow: 0 0 0 0px rgba(79, 70, 229, 0.4); }
          50% { transform: translate(-50%, -50%) scale(1.2); box-shadow: 0 0 15px 6px rgba(79, 70, 229, 0.6); }
        }
        .animate-shake {
          animation: shake 0.25s ease-in-out;
        }
        .animate-ping-subtle {
          animation: ping-subtle 1.2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
