import { getStore } from "@netlify/blobs";

export const ADVENT_MONTH = 11; // December (0-indexed)
export const LAST_ADVENT_DAY = 24; // Christmas Eve

const STORE_NAME = "advent-calendar";
const BLOB_KEY = "schedule";

export type PrizeItem = {
  name: string;
  quantity: number;
};

export type DayAssignment = {
  user: string | null;
  prize: string | null;
};

export type AdventData = {
  year: number;
  users: string[];
  prizes: PrizeItem[];
  assignments: Record<number, DayAssignment>;
  revealedDays: number[];
};

export type PublicDay = {
  day: number;
  weekday: string;
  status: "locked" | "ready" | "revealed";
  isToday: boolean;
  unlocksAt?: number;
  user?: string | null;
  prize?: string | null;
};

const DEFAULT_USERS = [
  "Alice",
  "Bob",
  "Charlie",
  "Diana",
  "Ethan",
  "Fiona",
  "George",
  "Hannah",
  "Ian",
  "Julia",
  "Kevin",
  "Liam",
  "Mia",
  "Noah",
  "Olivia",
  "Paul",
  "Quinn",
  "Rachel",
];

const DEFAULT_PRIZES: PrizeItem[] = [
  { name: "Box of Luxury Chocolates", quantity: 4 },
  { name: "£10 Coffee Voucher", quantity: 4 },
  { name: "Festive Mug & Hot Cocoa", quantity: 3 },
  { name: "Scented Winter Candle", quantity: 3 },
  { name: "£20 Amazon Gift Card", quantity: 2 },
  { name: "Half Day Off", quantity: 2 },
];

const REVEAL_TIME_ZONE = "Europe/London";
const REVEAL_SECONDS_OF_DAY = (10 * 60 + 30) * 60; // 10:30am UK time

function getUkClock(now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: REVEAL_TIME_ZONE,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, Number(p.value)]),
  );
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    secondsOfDay: parts.hour * 3600 + parts.minute * 60 + parts.second,
  };
}

export function getServerToday(now: Date = new Date()): Date {
  // Remove or guard with `process.env.NODE_ENV !== "production"` once testing is complete
  if (process.env.NODE_ENV !== "production" && process.env.MOCK_DATE) {
    const [y, m, d] = process.env.MOCK_DATE.split("-").map(Number);
    if (y && m && d) {
      return new Date(y, m - 1, d);
    }
  }

  const uk = getUkClock(now);
  return new Date(uk.year, uk.month - 1, uk.day);
}

export function isRevealTimeReached(now: Date = new Date()): boolean {
  return getUkClock(now).secondsOfDay >= REVEAL_SECONDS_OF_DAY;
}

function getTodayUnlockTimestamp(now: Date): number {
  const secondsToGo = REVEAL_SECONDS_OF_DAY - getUkClock(now).secondsOfDay;
  return now.getTime() + secondsToGo * 1000;
}

export function getAdventWeekdays(year: number): number[] {
  const weekdays: number[] = [];
  for (let day = 1; day <= LAST_ADVENT_DAY; day++) {
    const dow = new Date(year, ADVENT_MONTH, day).getDay();
    if (dow !== 0 && dow !== 6) {
      weekdays.push(day);
    }
  }
  return weekdays;
}

function shuffleArray<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function expandPrizePool(prizes: PrizeItem[]): string[] {
  const pool: string[] = [];
  for (const item of prizes) {
    const cleanName = item.name.trim();
    const qty = Math.max(0, Math.floor(Number(item.quantity) || 0));
    if (!cleanName || qty === 0) continue;
    for (let i = 0; i < qty; i++) {
      pool.push(cleanName);
    }
  }
  return pool;
}

export function buildSchedule(
  year: number,
  users: string[],
  prizes: PrizeItem[],
): AdventData {
  const validDays = getAdventWeekdays(year);
  const shuffledUsers = shuffleArray(users);
  const shuffledPrizes = shuffleArray(expandPrizePool(prizes));
  const assignments: Record<number, DayAssignment> = {};

  validDays.forEach((day, index) => {
    assignments[day] = {
      user: shuffledUsers[index] ?? null,
      prize: shuffledPrizes[index] ?? null,
    };
  });

  return { year, users, prizes, assignments, revealedDays: [] };
}

function getBlobsStore() {
  if (process.env.NETLIFY_SITE_ID && process.env.NETLIFY_API_TOKEN) {
    return getStore(STORE_NAME, {
      siteID: process.env.NETLIFY_SITE_ID,
      token: process.env.NETLIFY_API_TOKEN,
    });
  }
  return getStore(STORE_NAME);
}

function withTimeout<T>(promise: Promise<T>, ms = 4000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Netlify Blobs operation timed out after ${ms}ms`));
    }, ms);

    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function readStore(): Promise<AdventData> {
  const fallbackYear = getServerToday().getFullYear();

  try {
    const blobStore = getBlobsStore();
    const existing = (await withTimeout(
      blobStore.get(BLOB_KEY, { type: "json" }) as Promise<AdventData | null>,
    )) as AdventData | null;

    if (!existing) {
      return buildSchedule(fallbackYear, DEFAULT_USERS, DEFAULT_PRIZES);
    }

    return existing;
  } catch (err) {
    console.error("Failed to read advent store from Netlify Blobs:", err);
    return buildSchedule(fallbackYear, DEFAULT_USERS, DEFAULT_PRIZES);
  }
}

export async function writeStore(data: AdventData): Promise<void> {
  const blobStore = getBlobsStore();
  await withTimeout(blobStore.setJSON(BLOB_KEY, data));
}

export async function getPublicCalendar(): Promise<{
  year: number;
  days: PublicDay[];
}> {
  const store = await readStore();
  const validDays = getAdventWeekdays(store.year);
  const clockNow = new Date();
  const now = getServerToday(clockNow);
  const awaitingRevealTime = !isRevealTimeReached(clockNow);

  const days: PublicDay[] = validDays.map((day) => {
    const doorDate = new Date(store.year, ADVENT_MONTH, day);
    doorDate.setHours(0, 0, 0, 0);

    const weekday = doorDate.toLocaleDateString("en-GB", { weekday: "short" });
    const isLocked = doorDate.getTime() > now.getTime();
    const isToday = doorDate.getTime() === now.getTime();
    const isPast = doorDate.getTime() < now.getTime();
    const isRevealed = !isLocked && isPast;

    if (isLocked) {
      return { day, weekday, status: "locked", isToday: false };
    }
    if (isToday && awaitingRevealTime) {
      return {
        day,
        weekday,
        status: "locked",
        isToday,
        unlocksAt: getTodayUnlockTimestamp(clockNow),
      };
    }
    if (!isRevealed) {
      return { day, weekday, status: "ready", isToday };
    }

    const entry = store.assignments[day];
    return {
      day,
      weekday,
      status: "revealed",
      isToday,
      user: entry?.user ?? null,
      prize: entry?.prize ?? null,
    };
  });

  return { year: store.year, days };
}
