'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePitchStore } from '@/store/pitch';
import { useAuthStore } from '@/store/auth';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getLevelForXp, xpToNextLevel, BADGE_DEFS } from '@/types';

const SUBSCORE_LABELS: Record<string, string> = {
  openingHook: 'Opening & Hook',
  valueProposition: 'Clarity & Confidence',
  objectionHandling: 'Objection Handling',
  closing: 'Closing Technique',
};

function ScoreBar({ label, score, max }: { label: string; score: number; max: number }) {
  const pct = (score / max) * 100;
  const color = pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-yellow-500' : 'bg-red-500';
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-white/60">{label}</span>
        <span className="font-bold text-white">{score}<span className="text-white/30">/{max}</span></span>
      </div>
      <div className="h-2 bg-white/8 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const { feedback, outcome, saveResult, isFetchingFeedback, selectedDifficulty, resetPitch } = usePitchStore();
  const { profile, refreshProfile } = useAuthStore();

  useEffect(() => {
    if (!feedback && !isFetchingFeedback) {
      router.replace('/pitch/setup');
    }
  }, []);

  useEffect(() => {
    if (saveResult) refreshProfile();
  }, [saveResult]);

  if (isFetchingFeedback || !feedback || !outcome) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        <p className="text-white/50 text-sm">Analysing your pitch…</p>
      </div>
    );
  }

  const won = outcome === 'win';
  const xpEarned = saveResult?.xpEarned ?? 0;
  const newBadges = saveResult?.newBadges ?? [];

  const currentXp = profile?.xp ?? 0;
  const level = getLevelForXp(currentXp);
  const { current: xpProgress, needed: xpNeeded, pct: xpPct } = xpToNextLevel(currentXp);

  const scoreColor =
    feedback.overallScore >= 80 ? 'text-green-400' :
    feedback.overallScore >= 60 ? 'text-yellow-400' : 'text-red-400';

  function handlePitchAgain() {
    resetPitch();
    router.push('/pitch/setup');
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">

      {/* Outcome banner */}
      <div className={`rounded-2xl p-6 text-center border ${
        won
          ? 'bg-green-500/10 border-green-500/25'
          : 'bg-red-500/10 border-red-500/25'
      }`}>
        <p className="text-4xl mb-2">{won ? '🎉' : '😔'}</p>
        <h1 className={`text-2xl font-black ${won ? 'text-green-400' : 'text-red-400'}`}>
          {won ? 'You closed it!' : 'They said no'}
        </h1>
        <p className="text-white/40 text-sm mt-1">
          {selectedDifficulty && `${selectedDifficulty.charAt(0).toUpperCase() + selectedDifficulty.slice(1)} difficulty`}
        </p>
      </div>

      {/* Overall score */}
      <Card className="p-6 text-center" glow>
        <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Overall Score</p>
        <p className={`text-7xl font-black ${scoreColor}`}>{feedback.overallScore}</p>
        <p className="text-white/30 text-sm mt-1">out of 100</p>
      </Card>

      {/* Score breakdown */}
      <Card className="p-5 space-y-4">
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest">Breakdown</p>
        {Object.entries(feedback.subscores).map(([key, val]) => (
          <ScoreBar
            key={key}
            label={SUBSCORE_LABELS[key] ?? key}
            score={val}
            max={25}
          />
        ))}
      </Card>

      {/* AI coaching tips */}
      {feedback.coachingTips?.length > 0 && (
        <Card className="p-5 space-y-3">
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest">Coach Feedback</p>
          {feedback.coachingTips.map((tip, i) => {
            const styles = {
              worked:  { label: '✅ What worked',  bg: 'bg-green-500/8',  border: 'border-green-500/20', text: 'text-green-400' },
              watchout:{ label: '⚠️ Watch out',    bg: 'bg-yellow-500/8', border: 'border-yellow-500/20',text: 'text-yellow-400' },
              tip:     { label: '💡 Tip',           bg: 'bg-brand/8',      border: 'border-brand/20',     text: 'text-brand' },
            }[tip.type] ?? { label: '💡 Tip', bg: 'bg-brand/8', border: 'border-brand/20', text: 'text-brand' };
            return (
              <div key={i} className={`rounded-xl p-4 border ${styles.bg} ${styles.border}`}>
                <p className={`text-[11px] font-bold uppercase tracking-wide mb-1.5 ${styles.text}`}>{styles.label}</p>
                <p className="text-sm text-white/80 leading-relaxed">{tip.text}</p>
              </div>
            );
          })}
        </Card>
      )}

      {/* XP earned */}
      <Card className="p-5" glow={xpEarned > 0}>
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest">XP Earned</p>
          <span className="text-2xl font-black text-brand">+{xpEarned}</span>
        </div>

        {profile && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-white/40">
              <span>Lv {level.number} · {level.title}</span>
              <span>{xpProgress} / {xpNeeded === 1 ? '∞' : xpNeeded} XP</span>
            </div>
            <div className="h-2 bg-white/8 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-700"
                style={{ width: `${xpPct * 100}%` }}
              />
            </div>
          </div>
        )}

        {saveResult?.newLevel && (
          <p className="text-xs text-brand font-semibold mt-3 text-center">
            ⬆ Levelled up to Level {saveResult.newLevelNumber}!
          </p>
        )}

        {newBadges.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/8">
            <p className="w-full text-xs text-white/40 mb-1">New badges unlocked</p>
            {BADGE_DEFS.filter((b) => newBadges.includes(b.slug)).map((b) => (
              <div
                key={b.slug}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-brand/15 border border-brand/25 rounded-xl"
                title={b.description}
              >
                <span>{b.icon}</span>
                <span className="text-xs font-semibold text-white/80">{b.title}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button variant="ghost" className="flex-1" onClick={handlePitchAgain}>
          🎯 Pitch Again
        </Button>
        <Button className="flex-1" onClick={() => { resetPitch(); router.push('/profile'); }}>
          View Profile
        </Button>
      </div>
    </div>
  );
}
