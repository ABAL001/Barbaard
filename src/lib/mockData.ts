import { Transaction } from '@/types';
import { SERVICES } from './services';

// ============================================================
// Seeded PRNG (mulberry32) — zelfde datum = zelfde data
// ============================================================

function hashSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function mulberry32(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================
// Vlaamse namen pool
// ============================================================

const FIRST_NAMES = [
  'Jan', 'Piet', 'Kris', 'Tom', 'Marc', 'Wim', 'Bart', 'Stef', 'Raf', 'Kevin',
  'Sven', 'Joris', 'Bram', 'Dries', 'Wouter', 'Maarten', 'Pieter', 'Filip',
  'Jeroen', 'Bert', 'Geert', 'Arne', 'Dieter', 'Davy', 'Luc', 'Erik',
  'Peter', 'Dirk', 'Ruben', 'Jef',
];

const LAST_NAMES = [
  'Peeters', 'Janssen', 'Maes', 'Willems', 'De Smet', 'Van Damme', 'Vermeersch',
  'Claes', 'Jacobs', 'Mertens', 'Goossens', 'Wouters', 'De Graef', 'Hendrickx',
  'Van den Berg', 'Coppens', 'Stevens', 'Pauwels', 'Hermans', 'Michiels',
  'Aerts', 'Bogaert', 'Vandenberghe', 'Desmet', 'Reynders',
];

// Populaire services met gewichten (hoger = vaker gekozen)
const SERVICE_WEIGHTS: { id: string; weight: number }[] = [
  { id: 'herensnit', weight: 25 },
  { id: 'herensnit-trim-baard', weight: 15 },
  { id: 'trim-hoofd', weight: 10 },
  { id: 'scheren-baard-full', weight: 10 },
  { id: 'herensnit-scheren-contour', weight: 8 },
  { id: 'trim-baard', weight: 8 },
  { id: 'scheren-baard-contour', weight: 6 },
  { id: 'herensnit-scheren-full', weight: 5 },
  { id: 'kindersnit', weight: 4 },
  { id: 'trim-hoofd-trim-baard', weight: 3 },
  { id: 'scheren-hoofd', weight: 2 },
  { id: 'trim-hoofd-scheren-contour', weight: 2 },
  { id: 'trim-hoofd-scheren-full', weight: 1 },
  { id: 'scheren-hoofd-trim-baard', weight: 1 },
];

const TOTAL_WEIGHT = SERVICE_WEIGHTS.reduce((sum, s) => sum + s.weight, 0);

// ============================================================
// Helper functions
// ============================================================

function pickName(rand: () => number, usedNames: Set<string>): string {
  let name: string;
  let attempts = 0;
  do {
    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    name = `${first} ${last}`;
    attempts++;
  } while (usedNames.has(name) && attempts < 50);
  usedNames.add(name);
  return name;
}

function pickService(rand: () => number) {
  let r = rand() * TOTAL_WEIGHT;
  for (const sw of SERVICE_WEIGHTS) {
    r -= sw.weight;
    if (r <= 0) {
      return SERVICES.find(s => s.id === sw.id)!;
    }
  }
  return SERVICES[0]; // fallback
}

function getDayOfWeek(dateStr: string): number {
  return new Date(dateStr + 'T12:00:00').getDay(); // 0=zo, 1=ma, ...
}

function getClientCount(dayOfWeek: number, rand: () => number): number {
  switch (dayOfWeek) {
    case 0: return 0; // Zondag: gesloten
    case 1: // Maandag: 50% gesloten, anders 2-4
      return rand() < 0.5 ? 0 : 2 + Math.floor(rand() * 3);
    case 2: // Dinsdag
    case 3: // Woensdag
      return 3 + Math.floor(rand() * 3); // 3-5
    case 4: // Donderdag
      return 4 + Math.floor(rand() * 3); // 4-6
    case 5: // Vrijdag
      return 5 + Math.floor(rand() * 4); // 5-8
    case 6: // Zaterdag
      return 5 + Math.floor(rand() * 4); // 5-8
    default: return 0;
  }
}

function formatTime(hours: number, minutes: number): string {
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// ============================================================
// Main mock generator
// ============================================================

export function getMockTransactions(date: string): Transaction[] {
  const seed = hashSeed(date);
  const rand = mulberry32(seed);
  const dayOfWeek = getDayOfWeek(date);
  const count = getClientCount(dayOfWeek, rand);

  if (count === 0) return [];

  const today = new Date().toISOString().split('T')[0];
  const isPast = date < today;
  const isToday = date === today;
  const usedNames = new Set<string>();
  const transactions: Transaction[] = [];

  let currentHour = 9;
  let currentMinute = 0;

  for (let i = 0; i < count; i++) {
    const name = pickName(rand, usedNames);
    const service = pickService(rand);
    const time = formatTime(currentHour, currentMinute);

    // Advance time by service duration + 5-15 min gap
    const gap = 5 + Math.floor(rand() * 11);
    const totalMinutes = currentMinute + service.duration + gap;
    currentHour += Math.floor(totalMinutes / 60);
    currentMinute = totalMinutes % 60;

    // Stop if past 18:00
    if (currentHour >= 18) break;

    // Determine status and payment
    let status: Transaction['status'] = 'pending';
    let paymentMethod: Transaction['payment_method'] = null;
    let cashChecked = false;

    if (isPast) {
      // ~7% no-show
      if (rand() < 0.07) {
        status = 'no_show';
      } else {
        status = 'completed';
        paymentMethod = rand() < 0.55 ? 'cash' : 'bancontact';
        cashChecked = paymentMethod === 'cash';
      }
    } else if (isToday) {
      // First ~40% completed, next one pending, rest upcoming
      const completedCount = Math.max(1, Math.floor(count * 0.4));
      if (i < completedCount) {
        status = 'completed';
        paymentMethod = rand() < 0.55 ? 'cash' : 'bancontact';
        cashChecked = paymentMethod === 'cash';
      } else if (i === completedCount && rand() < 0.08) {
        // Kleine kans op no-show vandaag
        status = 'no_show';
      } else {
        status = 'pending';
      }
    }
    // Future dates: all stay pending

    transactions.push({
      id: `mock-${date}-${i}`,
      date,
      time,
      google_event_id: `gcal-${date}-${i}`,
      client_name: name,
      service_id: service.id,
      description: service.name,
      amount: service.price,
      payment_method: paymentMethod,
      status,
      cash_checked: cashChecked,
      is_manual: false,
      sort_order: i,
      created_at: `${date}T08:00:00.000Z`,
      updated_at: `${date}T08:00:00.000Z`,
    });
  }

  return transactions;
}

// ============================================================
// Monthly aggregation for maandoverzicht
// ============================================================

function getDaysInMonth(monthStr: string): string[] {
  const [year, month] = monthStr.split('-').map(Number);
  const days: string[] = [];
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(`${year}-${month.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`);
  }
  return days;
}

export function getMockMonthTransactions(month: string): Map<string, Transaction[]> {
  const days = getDaysInMonth(month);
  const map = new Map<string, Transaction[]>();
  for (const day of days) {
    map.set(day, getMockTransactions(day));
  }
  return map;
}
