'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { createClient } from '@/lib/supabase/client';
import { XpBar } from '@/components/XpBar';
import { Card } from '@/components/ui/Card';
import { BADGE_DEFS, getLevelForXp, type Pitch } from '@/types';

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuthStore();
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [badges, setBadges] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    refreshProfile();
    const supabase = createClient();

    supabase
      .from('pitches')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setPitches((data as Pitch[]) ?? []));

    supabase
      .from('badges')
      .select('badge_slug')
      .eq('user_id', user.id)
      .then(({ data }) => setBadges((data ?? []).map((b) => b.badge_slug)));
  }, [user]);

  const level = profile ? getLevelForXp(profile.xp) : null;
  const wins = pitches.filter((p) => p.outcome === 'win').length;
  const losses = pitches.filter((p) => p.outcome === 'loss').length;
  const winRate = pitches.length ? Math.round((wins / pitches.length) * 100) : 0;
  const avgScore = pitches.length
    ? Math.round(pitches.reduce((acc, p) => acc + (p.overall_score ?? 0), 0) / pitches.length)
    : 0;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Profile header */}
      <Card className="p-6 flex items-center gap-4" glow>
        <div className="w-14 h-14 rounded-2xl bg-brand/20 border border-brand/30 flex items-center justify-center text-xl font-black text-brand">
          {profile?.username?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div className="flex-1">
          <p className="text-lg font-black text-white">{profile?.username ?? user?.email?.split('@')[0]}</p>
          {level && <p className="text-white/40 text-sm">Level {level.number} · {level.title}</p>}
          {profile && <div className="mt-2"><XpBar xp={profile.xp} /></div>}
        </div>
      </Card>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Pitches', value: pitches.length },
          { label: 'Win Rate', value: `${winRate}%` },
          { label: 'Avg Score', value: pitches.length ? avgScore : '—' },
          { label: '🔥 Streak', value: profile?.streak ?? 0 },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 text-center">
            <p className="text-xl font-black text-brand">{stat.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Badges */}
      <Card className="p-5">
        <p className="text-sm font-semibold text-white/70 mb-4">Badges</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {BADGE_DEFS.map((b) => {
            const earned = badges.includes(b.slug);
            return (
              <div
                key={b.slug}
                className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                  earned
                    ? 'bg-brand/10 border-brand/20'
                    : 'bg-white/3 border-white/8 opacity-40'
                }`}
              >
                <span className="text-lg">{b.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-white">{b.title}</p>
                  <p className="text-[10px] text-white/40">{b.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Pitch history */}
      <Card className="p-5">
        <p className="text-sm font-semibold text-white/70 mb-4">All Pitches</p>
        {pitches.length === 0 ? (
          <p className="text-sm text-white/30 text-center py-4">No pitches yet</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {pitches.map((pitch) => (
              <div
                key={pitch.id}
                className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/5"
              >
                <div>
                  <p className="text-sm font-medium text-white">{pitch.product_name}</p>
                  <p className="text-xs text-white/40">
                    vs {pitch.buyer_persona.name} · {pitch.difficulty} · {new Date(pitch.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white/60">{pitch.overall_score}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    pitch.outcome === 'win'
                      ? 'bg-green-500/15 text-green-400'
                      : 'bg-red-500/15 text-red-400'
                  }`}>
                    {pitch.outcome === 'win' ? 'W' : 'L'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
