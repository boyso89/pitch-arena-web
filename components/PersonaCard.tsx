'use client';
import type { BuyerPersona } from '@/types';

interface PersonaCardProps {
  persona: BuyerPersona;
  selected?: boolean;
  onClick?: () => void;
  badge?: React.ReactNode;
}

const difficultyStyle = {
  easy:   'text-green-400 bg-green-400/10 border-green-400/20',
  medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  hard:   'text-red-400 bg-red-400/10 border-red-400/20',
};

export function PersonaCard({ persona, selected, onClick, badge }: PersonaCardProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left p-4 rounded-2xl border transition-all
        ${selected
          ? 'border-brand bg-brand/10 shadow-lg shadow-brand/10'
          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8'
        }
      `}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-sm font-bold text-brand shrink-0">
          {persona.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-semibold text-white text-sm">{persona.name}</p>
            {badge ?? (
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border uppercase tracking-wide ${difficultyStyle[persona.difficulty]}`}>
                {persona.difficulty}
              </span>
            )}
          </div>
          <p className="text-xs text-white/50 mb-1">{persona.title} · {persona.company}</p>
          <p className="text-xs text-white/60 italic">"{persona.personalityTrait}"</p>
        </div>
      </div>
    </button>
  );
}
