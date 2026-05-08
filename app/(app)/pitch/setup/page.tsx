'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePitchStore } from '@/store/pitch';
import { PersonaCard } from '@/components/PersonaCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PERSONAS } from '@/data/personas';
import { PRESET_PRODUCTS } from '@/data/products';
import type { BuyerPersona, Difficulty, Product } from '@/types';

type Step = 'product' | 'difficulty' | 'persona';

const DIFFICULTIES: { value: Difficulty; label: string; desc: string; color: string }[] = [
  { value: 'easy',   label: 'Easy',   desc: 'Warm buyer, 1-2 soft questions',    color: 'green'  },
  { value: 'medium', label: 'Medium', desc: 'Budget concerns, needs persuading',  color: 'yellow' },
  { value: 'hard',   label: 'Hard',   desc: 'Skeptical, 4+ tough objections',     color: 'red'    },
];

export default function SetupPage() {
  const router = useRouter();
  const { setupPitch } = usePitchStore();
  const [step, setStep] = useState<Step>('product');
  const [product, setProduct] = useState<Product | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [persona, setPersona] = useState<BuyerPersona | null>(null);
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  function handleStart() {
    const finalProduct = useCustom
      ? { id: 'custom', name: customName, description: customDesc, category: 'Custom' }
      : product;
    if (!finalProduct || !difficulty || !persona) return;
    setupPitch(finalProduct, difficulty, persona);
    router.push('/pitch/chat');
  }

  const steps: Step[] = ['product', 'difficulty', 'persona'];
  const stepIdx = steps.indexOf(step);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">Set Up Your Pitch</h1>
        <p className="text-white/40 text-sm">Choose what you're selling, how hard to go, and who you're pitching.</p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1 last:flex-none">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              i < stepIdx ? 'bg-brand text-white' :
              i === stepIdx ? 'bg-brand text-white ring-4 ring-brand/20' :
              'bg-white/10 text-white/30'
            }`}>
              {i < stepIdx ? '✓' : i + 1}
            </div>
            <span className={`text-xs font-medium capitalize ${i === stepIdx ? 'text-white' : 'text-white/30'}`}>
              {s}
            </span>
            {i < steps.length - 1 && <div className="flex-1 h-px bg-white/10" />}
          </div>
        ))}
      </div>

      {/* Step 1: Product */}
      {step === 'product' && (
        <Card className="p-5 space-y-4">
          <p className="text-sm font-semibold text-white/70">What are you selling?</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRESET_PRODUCTS.map((p) => (
              <button
                key={p.id}
                onClick={() => { setProduct(p); setUseCustom(false); }}
                className={`text-left p-3 rounded-xl border transition-all ${
                  product?.id === p.id && !useCustom
                    ? 'border-brand bg-brand/10'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <p className="text-sm font-semibold text-white">{p.name}</p>
                <p className="text-[11px] text-white/40 mt-0.5">{p.category}</p>
              </button>
            ))}
          </div>

          <div>
            <button
              onClick={() => { setUseCustom(true); setProduct(null); }}
              className={`w-full text-left p-3 rounded-xl border transition-all ${
                useCustom
                  ? 'border-brand bg-brand/10'
                  : 'border-dashed border-white/20 bg-white/3 hover:border-white/40'
              }`}
            >
              <p className="text-sm font-semibold text-white/70">+ Custom product</p>
            </button>
            {useCustom && (
              <div className="mt-3 space-y-2">
                <input
                  placeholder="Product name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/30"
                />
                <textarea
                  placeholder="Describe what it does in one sentence…"
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/30 resize-none"
                />
              </div>
            )}
          </div>

          <Button
            className="w-full"
            disabled={!((product && !useCustom) || (useCustom && customName && customDesc))}
            onClick={() => setStep('difficulty')}
          >
            Next →
          </Button>
        </Card>
      )}

      {/* Step 2: Difficulty */}
      {step === 'difficulty' && (
        <Card className="p-5 space-y-4">
          <p className="text-sm font-semibold text-white/70">How tough is your buyer?</p>
          <div className="space-y-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.value}
                onClick={() => setDifficulty(d.value)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  difficulty === d.value
                    ? 'border-brand bg-brand/10'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full border ${
                    d.color === 'green' ? 'text-green-400 bg-green-400/10 border-green-400/20' :
                    d.color === 'yellow' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' :
                    'text-red-400 bg-red-400/10 border-red-400/20'
                  }`}>{d.label}</span>
                  <span className="text-sm text-white/60">{d.desc}</span>
                </div>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setStep('product')} className="flex-1">← Back</Button>
            <Button disabled={!difficulty} onClick={() => setStep('persona')} className="flex-1">Next →</Button>
          </div>
        </Card>
      )}

      {/* Step 3: Persona */}
      {step === 'persona' && (
        <Card className="p-5 space-y-4">
          <p className="text-sm font-semibold text-white/70">Who are you pitching?</p>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {PERSONAS.map((p) => (
              <PersonaCard
                key={p.id}
                persona={p}
                selected={persona?.id === p.id}
                onClick={() => setPersona(p)}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setStep('difficulty')} className="flex-1">← Back</Button>
            <Button disabled={!persona} onClick={handleStart} className="flex-1">Start Pitch 🎯</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
