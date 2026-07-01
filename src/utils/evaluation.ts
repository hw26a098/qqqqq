import { GameMode, BrainAgeEvaluation } from '../types';

/**
 * Evaluates game performance and calculates Brain Age, Rating, and Comments.
 */
export function evaluatePerformance(
  mode: GameMode,
  size: number, // grid dimension (3, 4, 5) or scattered count (10, 15, 20)
  duration: number, // in seconds
  accuracy: number // 0.0 to 1.0
): BrainAgeEvaluation {
  // Calculate an adjusted time that penalizes mistakes: e.g., +2.0 seconds per mistake
  const mistakes = accuracy < 1 ? Math.round((1 - accuracy) * size / accuracy) : 0;
  const adjustedTime = duration + mistakes * 1.5;

  let age = 35;
  let rating = 'B';
  let comment = '平均的な判断力です。さらなる高みを目指しましょう！';
  let color = 'text-green-500 bg-green-50 border-green-200';

  if (mode === 'grid') {
    if (size === 5) {
      // 5x5 Grid (1 to 25)
      if (adjustedTime < 12) {
        age = 18;
        rating = 'SSS';
        comment = '驚異的な周辺視野と瞬発力！もはや神の領域の脳細胞です。';
        color = 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900/30';
      } else if (adjustedTime < 16) {
        age = 22;
        rating = 'SS';
        comment = 'プロアスリート級の反応速度！脳が非常に若々しく活性化しています。';
        color = 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/30';
      } else if (adjustedTime < 21) {
        age = 26;
        rating = 'S';
        comment = '素晴らしい集中力と判断力！優れた脳年齢を維持しています。';
        color = 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-900/30';
      } else if (adjustedTime < 27) {
        age = 30;
        rating = 'A';
        comment = '反応速度が速いです！状況判断がスムーズに行われています。';
        color = 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/30';
      } else if (adjustedTime < 35) {
        age = 38;
        rating = 'B';
        comment = '標準的なスピードです。毎日トレーニングするとさらに縮まります！';
        color = 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/30';
      } else if (adjustedTime < 45) {
        age = 48;
        rating = 'C';
        comment = '少し慎重になりすぎたかもしれません。リラックスして再挑戦してみましょう。';
        color = 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/30';
      } else if (adjustedTime < 60) {
        age = 58;
        rating = 'D';
        comment = '脳がお疲れ気味かも？深呼吸をして、視野を広く持って挑みましょう。';
        color = 'text-slate-600 bg-slate-50 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800';
      } else {
        age = 68;
        rating = 'E';
        comment = 'マイペースに進められました。毎日遊ぶことで脳が確実に若返ります！';
        color = 'text-purple-600 bg-purple-50 border-purple-200 dark:bg-purple-950/20 dark:border-purple-900/30';
      }
    } else if (size === 4) {
      // 4x4 Grid (1 to 16)
      if (adjustedTime < 7) {
        age = 18; rating = 'SSS'; comment = '圧巻のスピード！画面全体を瞬時に捉えられています。';
        color = 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/20';
      } else if (adjustedTime < 10) {
        age = 22; rating = 'SS'; comment = '素晴らしい反射神経！淀みのない流れるようなタップでした。';
        color = 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20';
      } else if (adjustedTime < 13) {
        age = 27; rating = 'S'; comment = '非常に素早いです。視野の広さと手の連動がバッチリ。';
        color = 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20';
      } else if (adjustedTime < 17) {
        age = 32; rating = 'A'; comment = '良好なペースです。ミスなく安定したタップができています。';
        color = 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20';
      } else if (adjustedTime < 22) {
        age = 40; rating = 'B'; comment = '標準レベルです。1秒縮めるだけで判定が大きく向上します！';
        color = 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20';
      } else {
        age = 52; rating = 'C'; comment = '一歩一歩確認しながらタップしましたね。スピードアップを目指しましょう！';
        color = 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/20';
      }
    } else {
      // 3x3 Grid (1 to 9)
      if (adjustedTime < 3.5) {
        age = 18; rating = 'SSS'; comment = '神速のタップ！指が画面に吸い付くような超反応です。';
        color = 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/20';
      } else if (adjustedTime < 5.0) {
        age = 22; rating = 'SS'; comment = '文句なしの俊敏さ！次の数字への視線移動が極めてスムーズです。';
        color = 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20';
      } else if (adjustedTime < 6.5) {
        age = 28; rating = 'S'; comment = 'かなりの好反応です。この調子で大グリッドにも挑戦しましょう！';
        color = 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20';
      } else if (adjustedTime < 8.5) {
        age = 35; rating = 'A'; comment = 'しっかりとした判断力です。次はノーミスでの更なる高速化へ。';
        color = 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20';
      } else {
        age = 48; rating = 'B'; comment = '落ち着いて取り組めました。リフレッシュした状態での挑戦がお勧めです。';
        color = 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20';
      }
    }
  } else {
    // Scattered Mode (ランダム散布モード)
    // Here, numbers are randomly placed and have coordinates.
    // 10, 15, or 20 numbers.
    const normFactor = size / 15; // normalize to 15 numbers
    const normTime = adjustedTime / normFactor;

    if (normTime < 7) {
      age = 18;
      rating = 'SSS';
      comment = '凄まじい空間把握能力！散らばった数字を恐ろしい速さで見抜きました。';
      color = 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/20';
    } else if (normTime < 10) {
      age = 22;
      rating = 'SS';
      comment = '視覚情報の処理スピードがずば抜けています。卓越した瞬発力です！';
      color = 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20';
    } else if (normTime < 13) {
      age = 26;
      rating = 'S';
      comment = '流れるような索敵スピード！散布された数字を迷いなく追えています。';
      color = 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20';
    } else if (normTime < 17) {
      age = 32;
      rating = 'A';
      comment = '十分な状況分析力です。空間に散らばる情報へのアプローチが素早いです。';
      color = 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20';
    } else if (normTime < 23) {
      age = 40;
      rating = 'B';
      comment = '平均的な認知速度です。視野を狭めず、全体をぼんやり見るのがコツです！';
      color = 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20';
    } else {
      age = 52;
      rating = 'C';
      comment = 'あちこちに散らばった数字を見つけるのに少し時間がかかりました。次はきっとスピードアップできます！';
      color = 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/20';
    }
  }

  return { age, rating, comment, color };
}
