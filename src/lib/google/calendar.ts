import { google } from 'googleapis';
import { getAuthenticatedClient } from './auth';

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

  // Create start and end of day in Brussels timezone
  const timeMin = `${date}T00:00:00+01:00`;
  const timeMax = `${date}T23:59:59+01:00`;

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
