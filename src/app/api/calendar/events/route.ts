import { NextRequest, NextResponse } from 'next/server';
import { getEventsForDate } from '@/lib/google/calendar';
import { matchService } from '@/lib/matching';
import { supabase } from '@/lib/supabase';

// GET /api/calendar/events?date=2026-03-12
// Fetches events from Google Calendar, matches to services, and creates transactions
export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get('date');

  if (!date) {
    return NextResponse.json({ error: 'date parameter required' }, { status: 400 });
  }

  try {
    const events = await getEventsForDate(date);

    const results = [];
    for (const event of events) {
      // Check if transaction already exists for this Google event
      const { data: existing } = await supabase
        .from('transactions')
        .select('id')
        .eq('google_event_id', event.id)
        .single();

      if (existing) {
        results.push({ event_id: event.id, status: 'exists' });
        continue;
      }

      // Try to match service from event title
      const match = matchService(event.summary);

      // Check for learned alias
      let serviceId = match?.service.id || null;
      let description = match?.service.name || event.summary;
      let amount = match?.service.price || 0;

      if (!match) {
        // Check service_aliases table
        const normalized = event.summary.toLowerCase().trim();
        const { data: alias } = await supabase
          .from('service_aliases')
          .select('service_id')
          .eq('normalized_title', normalized)
          .single();

        if (alias) {
          const { SERVICES } = await import('@/lib/services');
          const aliasService = SERVICES.find(s => s.id === alias.service_id);
          if (aliasService) {
            serviceId = aliasService.id;
            description = aliasService.name;
            amount = aliasService.price;
          }
        }
      }

      // Extract time from event start
      const startDate = new Date(event.start);
      const time = startDate.toLocaleTimeString('nl-BE', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Europe/Brussels',
      });

      // Extract client name (if event title contains more than just service name)
      let clientName: string | null = null;
      if (match && event.summary.toLowerCase() !== match.service.name.toLowerCase()) {
        // Event title has more than just the service name - might contain client name
        const titleWithoutService = event.summary
          .replace(new RegExp(match.service.name, 'i'), '')
          .replace(/[-–—:,|]/g, '')
          .trim();
        if (titleWithoutService.length > 1) {
          clientName = titleWithoutService;
        }
      }

      // Create transaction
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: created, error }: { data: any; error: any } = await supabase
        .from('transactions')
        .insert({
          date,
          time,
          google_event_id: event.id,
          client_name: clientName,
          service_id: serviceId,
          description,
          amount,
          payment_method: null,
          status: 'pending',
          cash_checked: false,
          is_manual: false,
          sort_order: results.length,
        })
        .select()
        .single();

      if (error) {
        results.push({ event_id: event.id, status: 'error', error: error.message });
      } else {
        results.push({ event_id: event.id, status: 'created', transaction: created });
      }
    }

    return NextResponse.json({
      synced: results.length,
      results,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';

    if (message.includes('not connected')) {
      return NextResponse.json({ error: 'Google Calendar not connected' }, { status: 401 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
