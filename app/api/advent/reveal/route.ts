import { NextResponse } from "next/server";
import {
  ADVENT_MONTH,
  getAdventWeekdays,
  getServerToday,
  readStore,
  writeStore,
} from "@/lib/advent-store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const day = Number(body?.day);

    if (!Number.isInteger(day) || day < 1 || day > 24) {
      return NextResponse.json({ error: "Invalid day" }, { status: 400 });
    }

    const store = await readStore();
    const validDays = getAdventWeekdays(store.year);

    if (!validDays.includes(day)) {
      return NextResponse.json(
        { error: "Day is not an active weekday in December." },
        { status: 400 },
      );
    }

    const today = getServerToday();
    const doorDate = new Date(store.year, ADVENT_MONTH, day);
    doorDate.setHours(0, 0, 0, 0);

    if (doorDate.getTime() > today.getTime()) {
      return NextResponse.json(
        { error: "This door is still locked." },
        { status: 403 },
      );
    }

    if (!store.revealedDays.includes(day)) {
      store.revealedDays.push(day);
      store.revealedDays.sort((a, b) => a - b);
      await writeStore(store);
    }

    const entry = store.assignments[day] ?? { user: null, prize: null };

    return NextResponse.json({
      day,
      user: entry.user,
      prize: entry.prize,
    });
  } catch (err) {
    console.error("Failed to reveal advent day:", err);
    return NextResponse.json(
      { error: "Failed to reveal day" },
      { status: 500 },
    );
  }
}
