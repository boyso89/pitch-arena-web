import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tab = searchParams.get('tab') ?? 'alltime';

  const supabase = await createServiceClient();

  const { data: users, error: usersErr } = await supabase
    .from('users')
    .select('id, username, xp, level')
    .order('xp', { ascending: false })
    .limit(50);

  if (usersErr || !users) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }

  const userIds = users.map((u) => u.id);

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: pitches } = await supabase
    .from('pitches')
    .select('user_id, outcome, xp_earned, created_at')
    .in('user_id', userIds);

  const allPitches = pitches ?? [];

  const statsById: Record<string, { total: number; wins: number; weeklyXp: number }> = {};
  for (const p of allPitches) {
    if (!statsById[p.user_id]) statsById[p.user_id] = { total: 0, wins: 0, weeklyXp: 0 };
    statsById[p.user_id].total += 1;
    if (p.outcome === 'win') statsById[p.user_id].wins += 1;
    if (p.created_at >= weekAgo) statsById[p.user_id].weeklyXp += (p.xp_earned ?? 0);
  }

  const rows = users.map((u) => {
    const s = statsById[u.id] ?? { total: 0, wins: 0, weeklyXp: 0 };
    return {
      userId: u.id,
      username: u.username ?? 'Anonymous',
      xp: u.xp ?? 0,
      level: u.level ?? 1,
      totalPitches: s.total,
      wins: s.wins,
      winRate: s.total > 0 ? Math.round((s.wins / s.total) * 100) : 0,
      weeklyXp: s.weeklyXp,
    };
  });

  if (tab === 'weekly') {
    rows.sort((a, b) => b.weeklyXp - a.weeklyXp);
  }

  return NextResponse.json({ rows });
}
