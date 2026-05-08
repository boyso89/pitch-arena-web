import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { calculateXp, levelFromXp } from '@/lib/xp';
import { checkAndAwardBadges } from '@/lib/badges';
import type { SavePitchPayload, Outcome } from '@/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const body = (await request.json()) as SavePitchPayload;
  const { userId, product, difficulty, buyerPersona, transcript, outcome, feedback } = body;

  if (!userId || !product || !difficulty || !buyerPersona || !transcript || !outcome || !feedback) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const supabase = await createServiceClient();

  const { data: user, error: userErr } = await supabase
    .from('users')
    .select('xp, level, streak, last_played')
    .eq('id', userId)
    .single();

  if (userErr || !user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const today = new Date().toISOString().split('T')[0];
  const lastPlayed = user.last_played ? new Date(user.last_played).toISOString().split('T')[0] : null;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let newStreak = user.streak;
  if (lastPlayed === today) {
    // same day — streak unchanged
  } else if (lastPlayed === yesterday) {
    newStreak += 1;
  } else {
    newStreak = 1;
  }

  const xpEarned = calculateXp({ outcome, difficulty, overallScore: feedback.overallScore, currentStreak: newStreak });
  const newXp = user.xp + xpEarned;
  const oldLevel = user.level;
  const newLevel = levelFromXp(newXp);

  try {
    await supabase.from('pitches').insert({
      user_id: userId,
      product_name: product.name,
      product_description: product.description,
      difficulty,
      buyer_persona: buyerPersona,
      transcript,
      outcome,
      overall_score: feedback.overallScore,
      feedback,
      xp_earned: xpEarned,
    }).throwOnError();

    await supabase
      .from('users')
      .update({ xp: newXp, level: newLevel, streak: newStreak, last_played: new Date().toISOString() })
      .eq('id', userId)
      .throwOnError();

    const [{ data: existingBadges }, { data: recentPitches }] = await Promise.all([
      supabase.from('badges').select('badge_slug').eq('user_id', userId),
      supabase.from('pitches').select('outcome').eq('user_id', userId).order('created_at', { ascending: false }).limit(10),
    ]);

    const newBadges = await checkAndAwardBadges({
      supabase,
      userId,
      outcome,
      difficulty,
      feedback,
      existingBadgeSlugs: (existingBadges ?? []).map((b) => b.badge_slug as any),
      recentOutcomes: (recentPitches ?? []).map((p) => p.outcome as Outcome),
      currentStreak: newStreak,
    });

    return NextResponse.json({
      xpEarned,
      newBadges,
      newLevel: newLevel > oldLevel,
      newLevelNumber: newLevel > oldLevel ? newLevel : undefined,
    });
  } catch (err) {
    console.error('Save error:', err);
    return NextResponse.json({ error: 'Failed to save pitch' }, { status: 500 });
  }
}
