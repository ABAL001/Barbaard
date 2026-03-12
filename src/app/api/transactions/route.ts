import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/transactions?date=2026-03-12
export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get('date');

  if (!date) {
    return NextResponse.json({ error: 'date parameter required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('date', date)
    .order('sort_order', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/transactions
export async function POST(request: NextRequest) {
  const body = await request.json();

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      date: body.date,
      time: body.time || null,
      google_event_id: body.google_event_id || null,
      client_name: body.client_name || null,
      service_id: body.service_id || null,
      description: body.description,
      amount: body.amount,
      payment_method: body.payment_method || null,
      status: body.status || 'pending',
      cash_checked: body.cash_checked || false,
      is_manual: body.is_manual || false,
      sort_order: body.sort_order || 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
