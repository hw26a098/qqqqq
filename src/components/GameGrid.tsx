import { useState, useEffect, useRef } from 'react';
import { playTapCorrect, playTapIncorrect } from '../utils/audio';
import { TapRecord, GameResult } from '../types';

interface GameGridProps {
  size: number; // 3, 4, or 5
  onFinish: (result: GameResult) => void;
  onQuit: () => void;
}

interface GridCell {
  id: string;
  number: number;
  tapped: boolean;
}

export default function GameGrid({ size, onFinish, onQuit }: GameGridProps) {
  const totalNumbers = size * size;
  const [cells, setCells] = useState<GridCell[]>([]);
  const [nextExpected, setNextExpected] = useState<number>(1);
  const [mistakesCount, setMistakesCount] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [wrongCellId, setWrongCellId] = useState<string | null>(null);

  // Timestamps and records
  const startTimeRef = useRef<number>(0);
  const prevTapTimeRef = useRef<number>(0);
  const tapRecordsRef = useRef<TapRecord[]>([]);
  const timerRef = useRef<number | null>(null);

  // Initialize and shuffle grid on load
  useEffect(() => {
    const originalNumbers = Array.from({ length: totalNumbers }, (_, i) => i + 1);
    
    // Fisher-Yates Shuffle
    const shuffled = [...originalNumbers];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const gridCells: GridCell[] = shuffled.map((num, idx) => ({
      id: `cell-${idx}-${num}`,
      number: num,
      tapped: false,
    }));

    setCells(gridCells);
    
    // Start stopwatch
    const now = performance.now();
    startTimeRef.current = now;
    prevTapTimeRef.current = now;

    const tick = () => {
      setElapsedTime((performance.now() - startTimeRef.current) / 1000);
      timerRef.current = requestAnimationFrame(tick);
    };
    timerRef.current = requestAnimationFrame(tick);

    return () => {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
      }
    };
  }, [size, totalNumbers]);

  const handleCellClick = (cell: GridCell) => {
    if (cell.tapped) return;

    const now = performance.now();
    const reactionTime = now - prevTapTimeRef.current;

    if (cell.number === nextExpected) {
      // Correct tap!
      playTapCorrect(nextExpected - 1, totalNumbers);
      
      // Save record
      const record: TapRecord = {
        number: cell.number,
        timestamp: now,
        isCorrect: true,
        reactionTime: reactionTime,
      };
      tapRecordsRef.current.push(record);
      prevTapTimeRef.current = now;

      // Update cell state
      setCells((prev) =>
        prev.map((c) => (c.id === cell.id ? { ...c, tapped: true } : c))
      );

      const nextVal = nextExpected + 1;
      if (nextExpected === totalNumbers) {
        // Game Completed!
        if (timerRef.current) {
          cancelAnimationFrame(timerRef.current);
        }
        const totalDuration = (now - startTimeRef.current) / 1000;
        
        // Compute accuracy
        const totalTaps = tapRecordsRef.current.length;
        const correctCount = totalNumbers;
        const accuracy = totalTaps > 0 ? correctCount / totalTaps : 1;

        // Score formula: (Base scale / time) * accuracy^2
        const baseScore = totalNumbers * 1000;
        const finalScore = Math.round((baseScore / totalDuration) * Math.pow(accuracy, 2));

        onFinish({
          mode: 'grid',
          size,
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
      // Incorrect tap
      playTapIncorrect();
      setMistakesCount((m) => m + 1);

      // Flash wrong cell red
      setWrongCellId(cell.id);
      setTimeout(() => setWrongCellId(null), 300);

      // Save wrong record
      const record: TapRecord = {
        number: cell.number,
        timestamp: now,
        isCorrect: false,
        reactionTime: reactionTime,
      };
      tapRecordsRef.current.push(record);
      // Do not update prevTapTimeRef so reactionTime includes searching from previous success
    }
  };

  // Grid styling configurations
  const getGridColsClass = () => {
    if (size === 3) return 'grid-cols-3';
    if (size === 4) return 'grid-cols-4';
    return 'grid-cols-5';
  };

  const getCellSizeClass = () => {
    if (size === 3) return 'aspect-square text-3xl sm:text-4xl';
    if (size === 4) return 'aspect-square text-2xl sm:text-3xl';
    return 'aspect-square text-xl sm:text-2xl';
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center space-y-3 px-4" id="game-grid-playing">
      
      {/* HUD Bar */}
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-3 flex justify-between items-center shadow-md">
        
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            次の数字
          </span>
          <span className="text-xl font-black text-indigo-600 dark:text-indigo-400 animate-pulse">
            {nextExpected <= totalNumbers ? nextExpected : 'CLEAR'}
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

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden border border-slate-200/20 shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-300"
          style={{ width: `${((nextExpected - 1) / totalNumbers) * 100}%` }}
        />
      </div>

      {/* Schulte Grid Canvas */}
      <div className="w-full bg-slate-50 dark:bg-slate-950 p-2 sm:p-3 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-inner flex items-center justify-center">
        <div className={`grid ${getGridColsClass()} gap-1.5 sm:gap-2 w-full max-w-[280px] sm:max-w-[340px]`}>
          {cells.map((cell) => {
            const isWrong = wrongCellId === cell.id;
            
            return (
              <button
                key={cell.id}
                onClick={() => handleCellClick(cell)}
                disabled={cell.tapped}
                className={`
                  ${getCellSizeClass()}
                  font-black rounded-xl select-none flex items-center justify-center transition-all duration-200 shadow-sm relative cursor-pointer
                  ${
                    cell.tapped
                      ? 'bg-transparent text-transparent border-transparent scale-90 opacity-0 pointer-events-none'
                      : isWrong
                      ? 'bg-rose-500 border-rose-500 text-white animate-shake scale-95 shadow-rose-300/30'
                      : 'bg-white dark:bg-slate-900 border border-slate-200/10 dark:border-slate-850 text-slate-900 dark:text-slate-100 active:scale-95 active:bg-indigo-50 hover:border-indigo-300 dark:hover:border-indigo-800'
                  }
                `}
                id={`grid-cell-${cell.number}`}
              >
                {cell.number}
              </button>
            );
          })}
        </div>
      </div>



      {/* Embedded CSS Shake Animation */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-4px); }
          40%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.25s ease-in-out;
        }
      `}</style>
    </div>
  );
}
