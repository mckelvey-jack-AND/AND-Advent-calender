import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { buildSchedule, readStore, writeStore } from "@/lib/advent-store";

const COOKIE_NAME = "advent_admin_session";

async function isAuthenticated() {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value === process.env.ADMIN_CODE;
}

// Login with server-side passcode
export async function POST(request: Request) {
  const { code } = await request.json();
  const secret = process.env.ADMIN_CODE;

  if (!secret || code !== secret) {
    return NextResponse.json({ error: "Invalid code" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, secret, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours
  });
  return response;
}

// Get full unredacted schedule
export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(readStore());
}

// Update lists & re-shuffle, or close all doors
export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const store = readStore();

  if (body.action === "close_doors") {
    store.revealedDays = [];
    writeStore(store);
    return NextResponse.json(store);
  }

  if (body.action === "shuffle") {
    const next = buildSchedule(store.year, body.users, body.prizes);
    writeStore(next);
    return NextResponse.json(next);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

// Logout
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE_NAME);
  return response;
}
