import { NextResponse } from 'next/server';
import { PRESET_PRODUCTS } from '@/data/products';

export async function GET() {
  return NextResponse.json({ products: PRESET_PRODUCTS });
}
