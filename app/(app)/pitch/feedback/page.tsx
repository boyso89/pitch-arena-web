'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePitchStore } from '@/store/pitch';
import { FeedbackReport } from '@/components/FeedbackReport';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BADGE_DEFS } from '@/types';

export default function FeedbackPage() {
  const router = useRouter();
  const { feedback, outcome, saveResult, isFetchingFeedback, resetPitch } = usePitchStore();

  useEffect(() => {
    if (!feedback && !isFetchingFeedback) {
      router.replace('/pitch/setup');
    }
  }, []);

  if (isFetchingFeedback || !feedback || !outcome) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        <p className="text-white/50 text-sm">Analysing your pitch…</p>
      </div>
    );
  }

  const newBadges = saveResult?.newBadges ?? [];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white">Pitch Report</h1>
        <div className="flex gap-2">
          <Link href="/pitch/setup" onClick={resetPitch}>
            <Button variant="ghost" size="sm">Pitch Again</Button>
          </Link>
          <Link href="/dashboard" onClick={resetPitch}>
            <Button size="sm">Dashboard</Button>
          </Link>
        </div>
      </div>

      {/* XP earned */}
      {saveResult && (
        <Card className="p-4 flex items-center justify-between" glow>
          <div>
            <p className="text-sm font-semibold text-white">+{saveResult.xpEarned} XP earned</p>
            {saveResult.newLevel && (
              <p className="text-xs text-brand mt-0.5">⬆ Levelled up to {saveResult.newLevelNumber}!</p>
            )}
          </div>
          {newBadges.length > 0 && (
            <div className="flex gap-2">
              {BADGE_DEFS.filter((b) => newBadges.includes(b.slug)).map((b) => (
                <div key={b.slug} className="flex items-center gap-1.5 px-2 py-1 bg-brand/15 border border-brand/25 rounded-lg" title={b.description}>
                  <span>{b.icon}</span>
                  <span className="text-xs font-semibold text-white/80">{b.title}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <FeedbackReport feedback={feedback} outcome={outcome} />

      <div className="flex gap-3 pb-8">
        <Link href="/pitch/setup" className="flex-1" onClick={resetPitch}>
          <Button variant="ghost" className="w-full">Try Again</Button>
        </Link>
        <Link href="/dashboard" className="flex-1" onClick={resetPitch}>
          <Button className="w-full">Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
