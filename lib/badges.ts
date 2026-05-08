import type { BadgeSlug, Difficulty, Outcome, PitchFeedback } from '@/types';
import { SupabaseClient } from '@supabase/supabase-js';

interface BadgeCheckParams {
  supabase: SupabaseClient;
  userId: string;
  outcome: Outcome;
  difficulty: Difficulty;
  feedback: PitchFeedback;
  existingBadgeSlugs: BadgeSlug[];
  recentOutcomes: Outcome[];
  currentStreak: number;
}

export async function checkAndAwardBadges(params: BadgeCheckParams): Promise<BadgeSlug[]> {
  const { supabase, userId, outcome, difficulty, feedback, existingBadgeSlugs, recentOutcomes, currentStreak } = params;
  const toAward: BadgeSlug[] = [];
  const has = (slug: BadgeSlug) => existingBadgeSlugs.includes(slug);

  if (!has('first_close') && outcome === 'win') toAward.push('first_close');
  if (!has('hard_winner') && outcome === 'win' && difficulty === 'hard') toAward.push('hard_winner');
  if (!has('perfectionist') && feedback.overallScore >= 90) toAward.push('perfectionist');
  if (!has('streak_3') && currentStreak >= 3) toAward.push('streak_3');

  if (!has('comeback') && outcome === 'win') {
    const prev = recentOutcomes.slice(0, 3);
    if (prev.length === 3 && prev.every((o) => o === 'loss')) toAward.push('comeback');
  }

  if (!has('objection_master')) {
    const count = feedback.betterResponses.length +
      feedback.strengths.filter((s) => /object/i.test(s)).length;
    if (count >= 5) toAward.push('objection_master');
  }

  if (toAward.length === 0) return [];

  await supabase
    .from('badges')
    .insert(toAward.map((slug) => ({ user_id: userId, badge_slug: slug })))
    .throwOnError();

  return toAward;
}
