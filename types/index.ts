export interface UserProfile {
  id: string;
  username: string;
  xp: number;
  level: number;
  streak: number;
  last_played: string | null;
  created_at: string;
}

export type Level = {
  number: number;
  title: string;
  minXp: number;
  maxXp: number;
};

export const LEVELS: Level[] = [
  { number: 1, title: 'Rookie',  minXp: 0,    maxXp: 499  },
  { number: 2, title: 'Closer',  minXp: 500,  maxXp: 1499 },
  { number: 3, title: 'Shark',   minXp: 1500, maxXp: 3499 },
  { number: 4, title: 'Legend',  minXp: 3500, maxXp: Infinity },
];

export function getLevelForXp(xp: number): Level {
  return [...LEVELS].reverse().find((l) => xp >= l.minXp) ?? LEVELS[0];
}

export function xpToNextLevel(xp: number): { current: number; needed: number; pct: number } {
  const level = getLevelForXp(xp);
  if (level.number === 4) return { current: xp - level.minXp, needed: 1, pct: 1 };
  const current = xp - level.minXp;
  const needed = level.maxXp - level.minXp + 1;
  return { current, needed, pct: Math.min(current / needed, 1) };
}

export type Difficulty = 'easy' | 'medium' | 'hard';
export type Outcome = 'win' | 'loss' | 'forfeit';

export interface Message {
  role: 'buyer' | 'user';
  content: string;
}

export interface BuyerPersona {
  id: string;
  name: string;
  title: string;
  company: string;
  personalityTrait: string;
  difficulty: Difficulty;
  avatar: string;
  isCustom?: boolean;
  industry?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface FeedbackSubscores {
  openingHook: number;
  valueProposition: number;
  objectionHandling: number;
  closing: number;
}

export interface BetterResponse {
  buyerLine: string;
  userResponse: string;
  betterResponse: string;
}

export interface CoachingTip {
  type: 'worked' | 'watchout' | 'tip';
  text: string;
}

export interface PitchFeedback {
  overallScore: number;
  subscores: FeedbackSubscores;
  strengths: string[];
  improvements: string[];
  betterResponses: BetterResponse[];
  summary: string;
  coachingTips: CoachingTip[];
}

export interface Pitch {
  id: string;
  user_id: string;
  product_name: string;
  product_description: string;
  difficulty: Difficulty;
  buyer_persona: BuyerPersona;
  transcript: Message[];
  outcome: Outcome;
  overall_score: number;
  feedback: PitchFeedback;
  xp_earned: number;
  created_at: string;
}

export type BadgeSlug =
  | 'first_close'
  | 'hard_winner'
  | 'comeback'
  | 'perfectionist'
  | 'streak_3'
  | 'objection_master';

export interface BadgeDef {
  slug: BadgeSlug;
  title: string;
  description: string;
  icon: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  { slug: 'first_close',      title: 'First Close',      description: 'Win your first pitch',               icon: '🤝' },
  { slug: 'hard_winner',      title: 'Hard Winner',      description: 'Win on Hard difficulty',             icon: '💪' },
  { slug: 'comeback',         title: 'Comeback Kid',     description: 'Win after 3 losses in a row',        icon: '🔥' },
  { slug: 'perfectionist',    title: 'Perfectionist',    description: 'Score 90+ overall',                  icon: '💎' },
  { slug: 'streak_3',         title: 'On a Roll',        description: 'Maintain a 3-day streak',            icon: '⚡' },
  { slug: 'objection_master', title: 'Objection Master', description: 'Handle 5+ objections in one pitch',  icon: '🛡️' },
];

export interface SavePitchPayload {
  userId: string;
  product: Product;
  difficulty: Difficulty;
  buyerPersona: BuyerPersona;
  transcript: Message[];
  outcome: Outcome;
  feedback: PitchFeedback;
}

export interface SavePitchResult {
  xpEarned: number;
  newBadges: BadgeSlug[];
  newLevel: boolean;
  newLevelNumber?: number;
}
