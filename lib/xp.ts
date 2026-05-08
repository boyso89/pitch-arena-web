import type { Difficulty, Outcome } from '@/types';

export function calculateXp(params: {
  outcome: Outcome;
  difficulty: Difficulty;
  overallScore: number;
  currentStreak: number;
}): number {
  const { outcome, difficulty, overallScore, currentStreak } = params;
  const base = outcome === 'win' ? 100 : 20;
  const multiplier = difficulty === 'easy' ? 1.0 : difficulty === 'medium' ? 1.5 : 2.5;
  const scoreBonus = Math.floor((overallScore / 100) * 50);
  const streakBonus = currentStreak * 10;
  return Math.round(base * multiplier + scoreBonus + streakBonus);
}

export function levelFromXp(xp: number): number {
  if (xp >= 3500) return 4;
  if (xp >= 1500) return 3;
  if (xp >= 500) return 2;
  return 1;
}
