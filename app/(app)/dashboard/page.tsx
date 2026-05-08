'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/auth';
import { XpBar } from '@/components/XpBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BADGE_DEFS, getLevelForXp, type Pitch } from '@/types';

export default function DashboardPage() {
  const router = useRouter();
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
      .limit(5)
      .then(({ data }) => setPitches((data as Pitch[]) ?? []));

    supabase
      .from('badges')
      .select('badge_slug')
      .eq('user_id', user.id)
      .then(({ data }) => setBadges((data ?? []).map((b) => b.badge_slug)));
  }, [user]);

  const level = profile ? getLevelForXp(profile.xp) : null;
  const wins = pitches.filter((p) => p.outcome === 'win').length;
  const avgScore = pitches.length
    ? Math.round(pitches.reduce((acc, p) => acc + (p.overall_score ?? 0), 0) / pitches.length)
    : 0;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">
            Welcome back{profile?.username ? `, ${profile.username}` : ''}
          </h1>
          {level && <p className="text-white/40 text-sm mt-0.5">Level {level.number} · {level.title}</p>}
        </div>
        <Button size="lg" onClick={() => router.push('/pitch/setup')}>🎯 Start Pitch</Button>
      </div>

      {/* XP bar */}
      {profile && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-white/70">Progress</p>
            <p className="text-sm text-white/40">🔥 {profile.streak}-day streak</p>
          </div>
          <XpBar xp={profile.xp} />
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pitches', value: pitches.length },
          { label: 'Wins', value: wins },
          { label: 'Avg Score', value: pitches.length ? avgScore : '—' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 text-center">
            <p className="text-2xl font-black text-brand">{stat.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Badges */}
      {badges.length > 0 && (
        <Card className="p-5">
          <p className="text-sm font-semibold text-white/70 mb-4">Badges</p>
          <div className="flex flex-wrap gap-3">
            {BADGE_DEFS.filter((b) => badges.includes(b.slug)).map((b) => (
              <div
                key={b.slug}
                className="flex items-center gap-2 px-3 py-2 bg-brand/10 border border-brand/20 rounded-xl"
                title={b.description}
              >
                <span>{b.icon}</span>
                <span className="text-xs font-semibold text-white/80">{b.title}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Recent pitches */}
      {pitches.length > 0 && (
        <Card className="p-5">
          <p className="text-sm font-semibold text-white/70 mb-4">Recent Pitches</p>
          <div className="space-y-2">
            {pitches.map((pitch) => (
              <div
                key={pitch.id}
                className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/5"
              >
                <div>
                  <p className="text-sm font-medium text-white">{pitch.product_name}</p>
                  <p className="text-xs text-white/40">
                    {pitch.difficulty} · {new Date(pitch.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-white/70">{pitch.overall_score}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    pitch.outcome === 'win'
                      ? 'bg-green-500/15 text-green-400'
                      : 'bg-red-500/15 text-red-400'
                  }`}>
                    {pitch.outcome === 'win' ? 'Won' : 'Lost'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {pitches.length === 0 && (
        <Card className="p-10 text-center">
          <p className="text-4xl mb-3">🎯</p>
          <p className="text-white font-semibold mb-1">No pitches yet</p>
          <p className="text-white/40 text-sm mb-5">Start your first pitch to begin training</p>
          <Button onClick={() => router.push('/pitch/setup')}>Start your first pitch</Button>
        </Card>
      )}
    </div>
  );
}
