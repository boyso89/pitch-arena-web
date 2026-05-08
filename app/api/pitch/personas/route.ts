import { NextResponse } from 'next/server';
import { PERSONAS } from '@/data/personas';

export async function GET() {
  return NextResponse.json({ personas: PERSONAS });
}
