import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/keepalive - prevents Supabase free tier from pausing
export async function GET() {
  const { error } = await supabase.from('settings').select('key').limit(1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, timestamp: new Date().toISOString() });
}
