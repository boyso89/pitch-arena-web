'use client';
import { create } from 'zustand';
import type { BuyerPersona, Difficulty, Message, Outcome, PitchFeedback, Product, SavePitchResult } from '@/types';

interface PitchState {
  selectedProduct: Product | null;
  selectedDifficulty: Difficulty | null;
  selectedPersona: BuyerPersona | null;
  transcript: Message[];
  turnCount: number;
  isStreaming: boolean;
  streamingContent: string;
  outcome: Outcome | null;
  feedback: PitchFeedback | null;
  saveResult: SavePitchResult | null;
  isFetchingFeedback: boolean;

  setupPitch: (product: Product, difficulty: Difficulty, persona: BuyerPersona) => void;
  addMessage: (msg: Message) => void;
  setStreaming: (val: boolean) => void;
  appendStreamChunk: (chunk: string) => void;
  commitStreamedMessage: () => void;
  setOutcome: (outcome: Outcome) => void;
  setFeedback: (feedback: PitchFeedback) => void;
  setSaveResult: (result: SavePitchResult) => void;
  setFetchingFeedback: (val: boolean) => void;
  resetPitch: () => void;
}

const initial = {
  selectedProduct: null,
  selectedDifficulty: null,
  selectedPersona: null,
  transcript: [],
  turnCount: 0,
  isStreaming: false,
  streamingContent: '',
  outcome: null,
  feedback: null,
  saveResult: null,
  isFetchingFeedback: false,
};

export const usePitchStore = create<PitchState>((set, get) => ({
  ...initial,

  setupPitch: (product, difficulty, persona) =>
    set({ ...initial, selectedProduct: product, selectedDifficulty: difficulty, selectedPersona: persona }),

  addMessage: (msg) =>
    set((s) => ({ transcript: [...s.transcript, msg], turnCount: s.turnCount + 1 })),

  setStreaming: (val) =>
    set({ isStreaming: val, streamingContent: val ? '' : get().streamingContent }),

  appendStreamChunk: (chunk) =>
    set((s) => ({ streamingContent: s.streamingContent + chunk })),

  commitStreamedMessage: () =>
    set((s) => ({
      transcript: [...s.transcript, { role: 'buyer', content: s.streamingContent }],
      turnCount: s.turnCount + 1,
      isStreaming: false,
      streamingContent: '',
    })),

  setOutcome: (outcome) => set({ outcome }),
  setFeedback: (feedback) => set({ feedback }),
  setSaveResult: (result) => set({ saveResult: result }),
  setFetchingFeedback: (val) => set({ isFetchingFeedback: val }),
  resetPitch: () => set(initial),
}));
