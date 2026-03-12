import { google } from 'googleapis';
import { getAuthenticatedClient } from './auth';

/**
 * Get the UTC offset string (e.g. "+01:00" or "+02:00") for a date in a timezone.
 * Handles winter/summer time automatically.
 */
function getTimezoneOffset(dateStr: string, timeZone: string): string {
  const date = new Date(`${dateStr}T12:00:00Z`);
  const formatter = new Intl.DateTimeFormat('en', {
    timeZone,
    timeZoneName: 'longOffset',
  });
  const parts = formatter.formatToParts(date);
  const tzPart = parts.find(p => p.type === 'timeZoneName');
  // Intl returns "GMT+1" or "GMT+2" — convert to "+01:00" / "+02:00"
  const match = tzPart?.value?.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) return '+01:00'; // fallback to CET
  const sign = match[1];
  const hours = match[2].padStart(2, '0');
  const minutes = match[3] || '00';
  return `${sign}${hours}:${minutes}`;
}

export interface CalendarEvent {
  id: string;
  summary: string; // Event title (usually contains service name)
  start: string; // ISO datetime
  end: string;
}

/**
 * Fetch calendar events for a specific date
 * Uses Europe/Brussels timezone
 */
export async function getEventsForDate(date: string): Promise<CalendarEvent[]> {
  const auth = await getAuthenticatedClient();
  if (!auth) {
    throw new Error('Google Calendar not connected');
  }

  const calendar = google.calendar({ version: 'v3', auth });

  // Build timezone-aware timestamps using Intl to get the correct UTC offset
  // This handles CET (+01:00) vs CEST (+02:00) automatically
  const tzOffset = getTimezoneOffset(date, 'Europe/Brussels');
  const timeMin = `${date}T00:00:00${tzOffset}`;
  const timeMax = `${date}T23:59:59${tzOffset}`;

  const response = await calendar.events.list({
    calendarId: 'primary',
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: 'startTime',
    timeZone: 'Europe/Brussels',
  });

  const events = response.data.items || [];

  return events
    .filter(event => event.summary && event.start) // Skip events without title
    .map(event => ({
      id: event.id!,
      summary: event.summary!,
      start: event.start!.dateTime || event.start!.date || '',
      end: event.end?.dateTime || event.end?.date || '',
    }));
}
