import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/transactions/month?month=2026-03
export async function GET(request: NextRequest) {
  const month = request.nextUrl.searchParams.get('month');

  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: 'month parameter required (YYYY-MM)' }, { status: 400 });
  }

  const [year, m] = month.split('-').map(Number);
  const startDate = `${month}-01`;
  // Laatste dag van de maand
  const lastDay = new Date(year, m, 0).getDate();
  const endDate = `${month}-${lastDay.toString().padStart(2, '0')}`;

  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date')
      .order('sort_order');

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
