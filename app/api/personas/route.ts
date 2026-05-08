import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('custom_personas')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ personas: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { name, title, company, difficulty, personalityTrait, industry } = body;

  if (!name || !title || !company || !difficulty || !personalityTrait || !industry) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const avatar = name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();

  const { data, error } = await supabase
    .from('custom_personas')
    .insert({ user_id: user.id, name, title, company, difficulty, personality_trait: personalityTrait, industry, avatar })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ persona: data });
}
