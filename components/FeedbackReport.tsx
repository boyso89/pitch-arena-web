'use client';
import type { PitchFeedback } from '@/types';
import { Card } from './ui/Card';

interface FeedbackReportProps {
  feedback: PitchFeedback;
  outcome: string;
}

const subScoreLabels = {
  openingHook: 'Opening Hook',
  valueProposition: 'Value Prop',
  objectionHandling: 'Objections',
  closing: 'Closing',
};

function ScoreBar({ label, score, max }: { label: string; score: number; max: number }) {
  const pct = (score / max) * 100;
  const color = pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-yellow-500' : 'bg-red-500';
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-white/60">
        <span>{label}</span>
        <span className="font-semibold text-white">{score}/{max}</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function FeedbackReport({ feedback, outcome }: FeedbackReportProps) {
  const scoreColor = feedback.overallScore >= 80 ? 'text-green-400' : feedback.overallScore >= 60 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="space-y-6">
      {/* Overall score */}
      <Card className="p-6 text-center" glow>
        <p className="text-sm text-white/50 mb-1">Overall Score</p>
        <p className={`text-6xl font-black mb-1 ${scoreColor}`}>{feedback.overallScore}</p>
        <p className="text-sm text-white/40">out of 100</p>
        <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
          outcome === 'win' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
        }`}>
          {outcome === 'win' ? '✅ Deal Closed' : '❌ Deal Lost'}
        </div>
      </Card>

      {/* Sub-scores */}
      <Card className="p-5 space-y-4">
        <p className="text-sm font-semibold text-white/70 uppercase tracking-wide">Breakdown</p>
        {Object.entries(feedback.subscores).map(([key, val]) => (
          <ScoreBar
            key={key}
            label={subScoreLabels[key as keyof typeof subScoreLabels]}
            score={val}
            max={25}
          />
        ))}
      </Card>

      {/* Summary */}
      <Card className="p-5">
        <p className="text-sm font-semibold text-white/70 uppercase tracking-wide mb-2">Coach Summary</p>
        <p className="text-sm text-white/80 leading-relaxed">{feedback.summary}</p>
      </Card>

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5">
          <p className="text-sm font-semibold text-green-400 mb-3">✓ Strengths</p>
          <ul className="space-y-2">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="text-sm text-white/70 flex gap-2">
                <span className="text-green-400 shrink-0">·</span>{s}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-yellow-400 mb-3">↑ Improvements</p>
          <ul className="space-y-2">
            {feedback.improvements.map((s, i) => (
              <li key={i} className="text-sm text-white/70 flex gap-2">
                <span className="text-yellow-400 shrink-0">·</span>{s}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Better responses */}
      {feedback.betterResponses.length > 0 && (
        <Card className="p-5 space-y-5">
          <p className="text-sm font-semibold text-white/70 uppercase tracking-wide">How You Could Have Said It Better</p>
          {feedback.betterResponses.map((br, i) => (
            <div key={i} className="space-y-2 border-b border-white/8 pb-4 last:border-0 last:pb-0">
              <p className="text-xs text-white/40">Buyer said:</p>
              <p className="text-sm text-white/70 italic">"{br.buyerLine}"</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                <div className="bg-red-500/5 border border-red-500/15 rounded-xl p-3">
                  <p className="text-[10px] font-semibold text-red-400 mb-1 uppercase tracking-wide">You said</p>
                  <p className="text-xs text-white/60">"{br.userResponse}"</p>
                </div>
                <div className="bg-green-500/5 border border-green-500/15 rounded-xl p-3">
                  <p className="text-[10px] font-semibold text-green-400 mb-1 uppercase tracking-wide">Better response</p>
                  <p className="text-xs text-white/80">"{br.betterResponse}"</p>
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
