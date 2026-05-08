'use client';
import { useState, useEffect } from 'react';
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

const INDUSTRIES = ['Tech', 'Healthcare', 'Finance', 'Retail', 'Real Estate', 'Other'];

const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/30';

export default function SetupPage() {
  const router = useRouter();
  const { setupPitch } = usePitchStore();
  const [step, setStep] = useState<Step>('product');
  const [product, setProduct] = useState<Product | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [persona, setPersona] = useState<BuyerPersona | null>(null);
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [useCustomProduct, setUseCustomProduct] = useState(false);

  // Custom persona state
  const [customPersonas, setCustomPersonas] = useState<BuyerPersona[]>([]);
  const [showPersonaForm, setShowPersonaForm] = useState(false);
  const [savingPersona, setSavingPersona] = useState(false);
  const [personaForm, setPersonaForm] = useState({
    name: '', title: '', company: '', difficulty: 'easy' as Difficulty,
    personalityTrait: '', industry: 'Tech',
  });

  useEffect(() => {
    fetch('/api/personas')
      .then((r) => r.json())
      .then((d) => {
        if (d.personas) {
          setCustomPersonas(d.personas.map((p: any) => ({
            id: p.id,
            name: p.name,
            title: p.title,
            company: p.company,
            personalityTrait: p.personality_trait,
            difficulty: p.difficulty as Difficulty,
            avatar: p.avatar,
            isCustom: true,
            industry: p.industry,
          })));
        }
      })
      .catch(() => {});
  }, []);

  function handleStart() {
    const finalProduct = useCustomProduct
      ? { id: 'custom', name: customName, description: customDesc, category: 'Custom' }
      : product;
    if (!finalProduct || !difficulty || !persona) return;
    setupPitch(finalProduct, difficulty, persona);
    router.push('/pitch/chat');
  }

  async function handleSavePersona() {
    const { name, title, company, personalityTrait, industry } = personaForm;
    if (!name || !title || !company || !personalityTrait || !industry) return;
    setSavingPersona(true);
    try {
      const res = await fetch('/api/personas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...personaForm }),
      });
      const { persona: saved } = await res.json();
      if (saved) {
        const newPersona: BuyerPersona = {
          id: saved.id,
          name: saved.name,
          title: saved.title,
          company: saved.company,
          personalityTrait: saved.personality_trait,
          difficulty: saved.difficulty,
          avatar: saved.avatar,
          isCustom: true,
          industry: saved.industry,
        };
        setCustomPersonas((prev) => [newPersona, ...prev]);
        setPersona(newPersona);
        setShowPersonaForm(false);
        setPersonaForm({ name: '', title: '', company: '', difficulty: 'easy', personalityTrait: '', industry: 'Tech' });
      }
    } finally {
      setSavingPersona(false);
    }
  }

  async function handleDeletePersona(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    await fetch(`/api/personas/${id}`, { method: 'DELETE' });
    setCustomPersonas((prev) => prev.filter((p) => p.id !== id));
    if (persona?.id === id) setPersona(null);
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
                onClick={() => { setProduct(p); setUseCustomProduct(false); }}
                className={`text-left p-3 rounded-xl border transition-all ${
                  product?.id === p.id && !useCustomProduct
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
              onClick={() => { setUseCustomProduct(true); setProduct(null); }}
              className={`w-full text-left p-3 rounded-xl border transition-all ${
                useCustomProduct
                  ? 'border-brand bg-brand/10'
                  : 'border-dashed border-white/20 bg-white/3 hover:border-white/40'
              }`}
            >
              <p className="text-sm font-semibold text-white/70">+ Custom product</p>
            </button>
            {useCustomProduct && (
              <div className="mt-3 space-y-2">
                <input placeholder="Product name" value={customName} onChange={(e) => setCustomName(e.target.value)} className={inputCls} />
                <textarea placeholder="Describe what it does in one sentence…" value={customDesc} onChange={(e) => setCustomDesc(e.target.value)} rows={2} className={`${inputCls} resize-none`} />
              </div>
            )}
          </div>
          <Button
            className="w-full"
            disabled={!((product && !useCustomProduct) || (useCustomProduct && customName && customDesc))}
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
                  difficulty === d.value ? 'border-brand bg-brand/10' : 'border-white/10 bg-white/5 hover:border-white/20'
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
            {/* Custom personas first */}
            {customPersonas.map((p) => (
              <div key={p.id} className="relative group">
                <PersonaCard
                  persona={p}
                  selected={persona?.id === p.id}
                  onClick={() => setPersona(p)}
                  badge={<span className="text-[10px] font-bold px-1.5 py-0.5 bg-brand/20 text-brand rounded-full">Custom</span>}
                />
                <button
                  onClick={(e) => handleDeletePersona(p.id, e)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 flex items-center justify-center rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400 text-xs"
                  title="Delete persona"
                >
                  🗑
                </button>
              </div>
            ))}

            {/* Default personas */}
            {PERSONAS.map((p) => (
              <PersonaCard
                key={p.id}
                persona={p}
                selected={persona?.id === p.id}
                onClick={() => setPersona(p)}
              />
            ))}
          </div>

          {/* Create custom persona */}
          {!showPersonaForm ? (
            <button
              onClick={() => setShowPersonaForm(true)}
              className="w-full text-left p-3 rounded-xl border border-dashed border-white/20 bg-white/3 hover:border-brand/40 hover:bg-brand/5 transition-all"
            >
              <p className="text-sm font-semibold text-white/60">+ Create Custom Buyer</p>
            </button>
          ) : (
            <div className="space-y-3 p-4 bg-white/3 rounded-xl border border-white/10">
              <p className="text-sm font-semibold text-white/70">New Custom Buyer</p>
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Name *" value={personaForm.name} onChange={(e) => setPersonaForm((f) => ({ ...f, name: e.target.value }))} className={inputCls} />
                <input placeholder="Job Title *" value={personaForm.title} onChange={(e) => setPersonaForm((f) => ({ ...f, title: e.target.value }))} className={inputCls} />
              </div>
              <input placeholder="Company *" value={personaForm.company} onChange={(e) => setPersonaForm((f) => ({ ...f, company: e.target.value }))} className={inputCls} />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={personaForm.difficulty}
                  onChange={(e) => setPersonaForm((f) => ({ ...f, difficulty: e.target.value as Difficulty }))}
                  className={inputCls}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                <select
                  value={personaForm.industry}
                  onChange={(e) => setPersonaForm((f) => ({ ...f, industry: e.target.value }))}
                  className={inputCls}
                >
                  {INDUSTRIES.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
                </select>
              </div>
              <textarea
                placeholder="Personality description * — e.g. Very price sensitive, always asks about ROI"
                value={personaForm.personalityTrait}
                onChange={(e) => setPersonaForm((f) => ({ ...f, personalityTrait: e.target.value }))}
                rows={2}
                className={`${inputCls} resize-none`}
              />
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setShowPersonaForm(false)} className="flex-1">Cancel</Button>
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={savingPersona || !personaForm.name || !personaForm.title || !personaForm.company || !personaForm.personalityTrait}
                  onClick={handleSavePersona}
                >
                  {savingPersona ? 'Saving…' : 'Save & Select'}
                </Button>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setStep('difficulty')} className="flex-1">← Back</Button>
            <Button disabled={!persona} onClick={handleStart} className="flex-1">Start Pitch 🎯</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
