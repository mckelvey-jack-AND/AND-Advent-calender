import { NextResponse } from "next/server";
import {
  ADVENT_MONTH,
  getAdventWeekdays,
  getServerToday,
  readStore,
  writeStore,
} from "@/lib/advent-store";

export async function POST(request: Request) {
  const { day } = await request.json();
  const store = await readStore();
  const validDays = getAdventWeekdays(store.year);

  if (typeof day !== "number" || !validDays.includes(day)) {
    return NextResponse.json({ error: "Invalid weekday" }, { status: 400 });
  }

  const now = getServerToday();
  const doorDate = new Date(store.year, ADVENT_MONTH, day);
  doorDate.setHours(0, 0, 0, 0);

  if (doorDate.getTime() > now.getTime()) {
    return NextResponse.json(
      { error: "This door is still locked." },
      { status: 403 },
    );
  }

  if (!store.revealedDays.includes(day)) {
    store.revealedDays.push(day);
    await writeStore(store);
  }

  const entry = store.assignments[day];
  return NextResponse.json({
    day,
    user: entry?.user ?? null,
    prize: entry?.prize ?? null,
  });
}
