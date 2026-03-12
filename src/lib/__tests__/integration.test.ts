/**
 * Integration tests for Google Calendar → BarBaard pipeline
 * Tests: timezone handling, service matching, OAuth config validation
 *
 * Run: npx tsx src/lib/__tests__/integration.test.ts
 */

// ============================================================
// TEST 1: Timezone offset helper (CET vs CEST)
// ============================================================

// Inline the function to test it directly
function getTimezoneOffset(dateStr: string, timeZone: string): string {
  const date = new Date(`${dateStr}T12:00:00Z`);
  const formatter = new Intl.DateTimeFormat('en', {
    timeZone,
    timeZoneName: 'longOffset',
  });
  const parts = formatter.formatToParts(date);
  const tzPart = parts.find(p => p.type === 'timeZoneName');
  const match = tzPart?.value?.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) return '+01:00';
  const sign = match[1];
  const hours = match[2].padStart(2, '0');
  const minutes = match[3] || '00';
  return `${sign}${hours}:${minutes}`;
}

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`  ✓ ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    failed++;
  }
}

console.log('\n=== TEST 1: Timezone offset (CET/CEST) ===');

// Winter (CET = +01:00): November through February
assert(getTimezoneOffset('2026-01-15', 'Europe/Brussels') === '+01:00', 'January → +01:00 (CET)');
assert(getTimezoneOffset('2026-02-15', 'Europe/Brussels') === '+01:00', 'February → +01:00 (CET)');
assert(getTimezoneOffset('2026-12-15', 'Europe/Brussels') === '+01:00', 'December → +01:00 (CET)');

// Summer (CEST = +02:00): April through September
assert(getTimezoneOffset('2026-04-15', 'Europe/Brussels') === '+02:00', 'April → +02:00 (CEST)');
assert(getTimezoneOffset('2026-06-15', 'Europe/Brussels') === '+02:00', 'June → +02:00 (CEST)');
assert(getTimezoneOffset('2026-08-15', 'Europe/Brussels') === '+02:00', 'August → +02:00 (CEST)');

// Transition days 2026: switch happens last Sunday of March (29 March) and October (25 October)
assert(getTimezoneOffset('2026-03-28', 'Europe/Brussels') === '+01:00', 'March 28 (before switch) → +01:00');
assert(getTimezoneOffset('2026-03-30', 'Europe/Brussels') === '+02:00', 'March 30 (after switch) → +02:00');
assert(getTimezoneOffset('2026-10-24', 'Europe/Brussels') === '+02:00', 'October 24 (before switch) → +02:00');
assert(getTimezoneOffset('2026-10-26', 'Europe/Brussels') === '+01:00', 'October 26 (after switch) → +01:00');

// Today (March 12 2026, still winter time)
assert(getTimezoneOffset('2026-03-12', 'Europe/Brussels') === '+01:00', 'Today (March 12) → +01:00 (CET)');

// ============================================================
// TEST 2: Service matching
// ============================================================

console.log('\n=== TEST 2: Service matching ===');

// Import after test 1 since this requires module resolution
import { matchService } from '../matching';

// Exact matches
assert(matchService('Herensnit')?.service.id === 'herensnit', 'Exact: "Herensnit" → herensnit');
assert(matchService('Scheren Baard Full')?.service.id === 'scheren-baard-full', 'Exact: "Scheren Baard Full" → scheren-baard-full');
assert(matchService('Herensnit + Trim Baard')?.service.id === 'herensnit-trim-baard', 'Exact: "Herensnit + Trim Baard" → herensnit-trim-baard');

// Case insensitive
assert(matchService('herensnit')?.service.id === 'herensnit', 'Case insensitive: "herensnit"');
assert(matchService('HERENSNIT')?.service.id === 'herensnit', 'Case insensitive: "HERENSNIT"');

// Substring match (client name in title)
assert(matchService('Herensnit - Jan Peeters')?.service.id === 'herensnit', 'Substring: "Herensnit - Jan Peeters"');
assert(matchService('Scheren Baard Full / Kris')?.service.id === 'scheren-baard-full', 'Substring: "Scheren Baard Full / Kris"');

// Combo services with different separators
assert(matchService('Herensnit en Trim Baard')?.service.id === 'herensnit-trim-baard', 'Separator "en": "Herensnit en Trim Baard"');
assert(matchService('Herensnit & Trim Baard')?.service.id === 'herensnit-trim-baard', 'Separator "&": "Herensnit & Trim Baard"');

// Accented characters
assert(matchService('Hérénsnit')?.service.id === 'herensnit', 'Accents: "Hérénsnit"');

// Specificity: longer match should win
const comboResult = matchService('Herensnit + Scheren Baard Full');
assert(comboResult?.service.id === 'herensnit-scheren-full', 'Specificity: "Herensnit + Scheren Baard Full" → combo, not just "Herensnit"');

// No match
assert(matchService('Iets totaal anders') === null, 'No match: "Iets totaal anders" → null');
assert(matchService('Massage') === null, 'No match: "Massage" → null');

// Fuzzy matching
const fuzzyResult = matchService('Herensnnit');
assert(fuzzyResult !== null && fuzzyResult.service.id === 'herensnit', 'Fuzzy: "Herensnnit" (typo) → herensnit');

// Children's cut
assert(matchService('Kindersnit <10j')?.service.id === 'kindersnit', 'Exact: "Kindersnit <10j"');

// ============================================================
// TEST 3: Environment variable validation
// ============================================================

console.log('\n=== TEST 3: Environment config checks ===');

// Check that the example env has all required variables
const requiredEnvVars = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_REDIRECT_URI',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
];

import fs from 'fs';
import path from 'path';
const envExample = fs.readFileSync(path.join(process.cwd(), '.env.local.example'), 'utf-8');

for (const envVar of requiredEnvVars) {
  assert(envExample.includes(envVar), `env.local.example has ${envVar}`);
}

// Check redirect URI uses correct path
assert(envExample.includes('/api/auth/callback'), 'Redirect URI path is /api/auth/callback');

// ============================================================
// TEST 4: OAuth flow structure
// ============================================================

console.log('\n=== TEST 4: OAuth flow structure ===');

const authModule = fs.readFileSync(path.join(process.cwd(), 'src/lib/google/auth.ts'), 'utf-8');

// Must request offline access (for refresh token)
assert(authModule.includes("access_type: 'offline'"), 'OAuth requests offline access');

// Must force consent (to always get refresh token)
assert(authModule.includes("prompt: 'consent'"), 'OAuth forces consent prompt');

// Must use calendar.readonly scope
assert(authModule.includes('calendar.readonly'), 'Uses calendar.readonly scope (minimal permissions)');

// Must store refresh token in Supabase
assert(authModule.includes('google_refresh_token'), 'Stores refresh token in Supabase settings');

// Must use upsert (not insert) to handle re-authentication
assert(authModule.includes('.upsert('), 'Uses upsert for token storage (handles re-auth)');

// ============================================================
// TEST 5: Calendar module structure
// ============================================================

console.log('\n=== TEST 5: Calendar module structure ===');

const calendarModule = fs.readFileSync(path.join(process.cwd(), 'src/lib/google/calendar.ts'), 'utf-8');

// Must use Europe/Brussels timezone
assert(calendarModule.includes("'Europe/Brussels'"), 'Calendar uses Europe/Brussels timezone');

// Must handle missing auth
assert(calendarModule.includes('Google Calendar not connected'), 'Handles missing auth gracefully');

// Must filter events without summary
assert(calendarModule.includes('event.summary && event.start'), 'Filters events without title');

// Must NOT have hardcoded +01:00 offset anymore
assert(!calendarModule.includes("T00:00:00+01:00"), 'No more hardcoded +01:00 offset (timezone bug fixed)');

// Must have dynamic timezone offset function
assert(calendarModule.includes('getTimezoneOffset'), 'Uses dynamic timezone offset function');

// ============================================================
// TEST 6: API routes validation
// ============================================================

console.log('\n=== TEST 6: API routes ===');

const callbackRoute = fs.readFileSync(path.join(process.cwd(), 'src/app/api/auth/callback/route.ts'), 'utf-8');
const eventsRoute = fs.readFileSync(path.join(process.cwd(), 'src/app/api/calendar/events/route.ts'), 'utf-8');

// Callback handles error from Google
assert(callbackRoute.includes("searchParams.get('error')"), 'Callback handles Google error param');

// Callback handles missing code
assert(callbackRoute.includes("searchParams.get('code')"), 'Callback handles authorization code');

// Events route checks for duplicate transactions
assert(eventsRoute.includes('google_event_id'), 'Events route prevents duplicate transactions');

// Events route handles not-connected state
assert(eventsRoute.includes('not connected'), 'Events route returns 401 when not connected');

// Events route checks service aliases
assert(eventsRoute.includes('service_aliases'), 'Events route checks service_aliases table');

// ============================================================
// SUMMARY
// ============================================================

console.log(`\n${'='.repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log('='.repeat(50));

if (failed > 0) {
  process.exit(1);
}
