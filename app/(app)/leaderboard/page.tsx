'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { Card } from '@/components/ui/Card';
import { getLevelForXp } from '@/types';

type Tab = 'alltime' | 'weekly';

interface Row {
  userId: string;
  username: string;
  xp: number;
  level: number;
  totalPitches: number;
  wins: number;
  winRate: number;
  weeklyXp: number;
}

const RANK_STYLES = [
  { bg: 'bg-yellow-400/10', border: 'border-yellow-400/25', text: 'text-yellow-400', medal: '🥇' },
  { bg: 'bg-white/8',       border: 'border-white/15',      text: 'text-white/60',   medal: '🥈' },
  { bg: 'bg-orange-400/8',  border: 'border-orange-400/20', text: 'text-orange-400', medal: '🥉' },
];

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState<Tab>('alltime');
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?tab=${tab}`)
      .then((r) => r.json())
      .then((d) => { setRows(d.rows ?? []); setLoading(false); });
  }, [tab]);

  const visibleRows = tab === 'weekly' ? rows.filter((r) => r.weeklyXp > 0) : rows;
  const myRow = rows.find((r) => r.userId === user?.id);
  const myRank = visibleRows.findIndex((r) => r.userId === user?.id) + 1;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Leaderboard</h1>
        <p className="text-white/40 text-sm mt-0.5">See how you stack up against other closers</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/8 w-fit">
        {(['alltime', 'weekly'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              tab === t ? 'bg-brand text-white shadow-md shadow-brand/25' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {t === 'alltime' ? 'All Time' : 'This Week'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      ) : visibleRows.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-4xl mb-3">🏆</p>
          <p className="text-white font-semibold mb-1">Be the first to claim the top spot</p>
          <p className="text-white/40 text-sm">Complete a pitch this week to appear here</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {visibleRows.map((row, i) => {
            const isMe = row.userId === user?.id;
            const rank = i + 1;
            const rankStyle = RANK_STYLES[i] ?? null;
            const levelInfo = getLevelForXp(row.xp);
            const score = tab === 'weekly' ? row.weeklyXp : row.xp;

            return (
              <div
                key={row.userId}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl border transition-all ${
                  isMe
                    ? 'bg-brand/8 border-brand/25 shadow-md shadow-brand/10'
                    : rankStyle
                    ? `${rankStyle.bg} ${rankStyle.border}`
                    : 'bg-white/3 border-white/8'
                }`}
              >
                {/* Rank */}
                <div className="w-8 shrink-0 text-center">
                  {rankStyle ? (
                    <span className="text-xl">{rankStyle.medal}</span>
                  ) : (
                    <span className="text-sm font-bold text-white/30">#{rank}</span>
                  )}
                </div>

                {/* Avatar */}
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                  isMe ? 'bg-brand/30 text-brand' : 'bg-white/8 text-white/50'
                }`}>
                  {row.username.slice(0, 2).toUpperCase()}
                </div>

                {/* Name + level */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${isMe ? 'text-brand' : 'text-white'}`}>
                    {row.username} {isMe && <span className="text-xs text-brand/70">(you)</span>}
                  </p>
                  <p className="text-xs text-white/30">Level {levelInfo.number} · {levelInfo.title}</p>
                </div>

                {/* Stats */}
                <div className="hidden sm:flex items-center gap-4 text-right shrink-0">
                  <div>
                    <p className="text-xs font-semibold text-white/70">{row.totalPitches}</p>
                    <p className="text-[10px] text-white/30">pitches</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white/70">{row.winRate}%</p>
                    <p className="text-[10px] text-white/30">win rate</p>
                  </div>
                </div>

                {/* XP */}
                <div className="text-right shrink-0">
                  <p className={`text-sm font-black ${rankStyle ? rankStyle.text : isMe ? 'text-brand' : 'text-white/60'}`}>
                    {score.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-white/30">{tab === 'weekly' ? 'XP this week' : 'total XP'}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky "you" row when not visible */}
      {!loading && myRow && myRank === 0 && tab === 'weekly' && (
        <Card className="p-4 border-brand/20 bg-brand/5">
          <p className="text-xs text-white/40 mb-2">Your position</p>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand/30 flex items-center justify-center text-xs font-black text-brand">
              {myRow.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-brand">{myRow.username}</p>
              <p className="text-xs text-white/30">No pitches this week yet</p>
            </div>
            <p className="text-sm font-black text-white/40">0 XP</p>
          </div>
        </Card>
      )}
    </div>
  );
}
