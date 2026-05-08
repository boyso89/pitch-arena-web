'use client';
import { getLevelForXp, xpToNextLevel } from '@/types';

interface XpBarProps {
  xp: number;
}

export function XpBar({ xp }: XpBarProps) {
  const level = getLevelForXp(xp);
  const { current, needed, pct } = xpToNextLevel(xp);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs text-white/50">
        <span>Lv {level.number} · {level.title}</span>
        <span>{current} / {needed === 1 ? '∞' : needed} XP</span>
      </div>
      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand rounded-full transition-all duration-700"
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}
