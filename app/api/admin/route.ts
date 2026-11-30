import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { buildSchedule, readStore, writeStore } from "@/lib/advent-store";

const COOKIE_NAME = "advent_admin_session";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSessionToken(): string | null {
  const secret = process.env.ADMIN_CODE;
  if (!secret) return null;
  return crypto
    .createHmac("sha256", secret)
    .update("advent-admin-session")
    .digest("hex");
}

async function isAuthenticated(): Promise<boolean> {
  const expected = getSessionToken();
  if (!expected) return false;

  const cookieStore = await cookies();
  const actual = cookieStore.get(COOKIE_NAME)?.value;
  if (!actual) return false;

  return safeEqual(actual, expected);
}

// Login with server-side passcode and set hashed HttpOnly cookie
export async function POST(request: Request) {
  const { code } = await request.json();
  const secret = process.env.ADMIN_CODE;
  const token = getSessionToken();

  if (
    typeof code !== "string" ||
    !secret ||
    !token ||
    !safeEqual(code, secret)
  ) {
    return NextResponse.json({ error: "Invalid code" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, token, {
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
  const store = await readStore();
  return NextResponse.json(store);
}

// Update lists & re-shuffle, or close all doors
export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const store = await readStore();

  if (body.action === "close_doors") {
    store.revealedDays = [];
    await writeStore(store);
    return NextResponse.json(store);
  }

  if (body.action === "shuffle") {
    const next = buildSchedule(store.year, body.users, body.prizes);
    await writeStore(next);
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
