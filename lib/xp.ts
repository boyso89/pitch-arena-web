import type { Difficulty, Outcome } from '@/types';

const WIN_XP: Record<Difficulty, number> = { easy: 50, medium: 100, hard: 200 };
const LOSS_XP = 20;

export function calculateXp(params: {
  outcome: Outcome;
  difficulty: Difficulty;
  overallScore: number;
  currentStreak: number;
}): number {
  const { outcome, difficulty } = params;
  return outcome === 'win' ? WIN_XP[difficulty] : LOSS_XP;
}

export function levelFromXp(xp: number): number {
  if (xp >= 3500) return 4;
  if (xp >= 1500) return 3;
  if (xp >= 500) return 2;
  return 1;
}
