import { NextResponse } from 'next/server';
import { generateFeedback } from '@/lib/claude';
import type { Difficulty, Message, Outcome, PitchFeedback, Product } from '@/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const { transcript, product, difficulty, outcome } = (await request.json()) as {
    transcript: Message[];
    product: Product;
    difficulty: Difficulty;
    outcome: Outcome;
  };

  if (!transcript || !product || !difficulty || !outcome) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  try {
    const raw = await generateFeedback(transcript, product, difficulty, outcome);
    const feedback: PitchFeedback = JSON.parse(raw);
    return NextResponse.json({ feedback });
  } catch (err) {
    console.error('Feedback error:', err);
    return NextResponse.json({ error: 'Failed to generate feedback' }, { status: 500 });
  }
}
