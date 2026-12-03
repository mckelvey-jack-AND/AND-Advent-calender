"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { PublicDay } from "@/lib/advent-store";
import {
  OPENED_COOKIE,
  parseOpened,
  type OpenedResult,
} from "@/lib/opened-doors";

const CALENDAR_YEAR = 2026;
const WEEKDAY_COLUMNS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;

const COOKIE_MAX_AGE = 60 * 60 * 24 * 60;
const cookieListeners = new Set<() => void>();

function subscribeToOpened(callback: () => void) {
  cookieListeners.add(callback);
  return () => {
    cookieListeners.delete(callback);
  };
}

function getOpenedSnapshot() {
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${OPENED_COOKIE}=`));
  return match ? match.slice(OPENED_COOKIE.length + 1) : "";
}

function saveOpened(day: number, result: OpenedResult) {
  const current = parseOpened(getOpenedSnapshot());
  current[day] = result;
  document.cookie = `${OPENED_COOKIE}=${encodeURIComponent(
    JSON.stringify(current),
  )}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  cookieListeners.forEach((listener) => listener());
}

function formatDay(day: number) {
  return String(day).padStart(2, "0");
}

function groupDaysByWeekdayColumns(
  days: PublicDay[],
  year: number = CALENDAR_YEAR,
): (PublicDay | null)[][] {
  const weeks = new Map<string, (PublicDay | null)[]>();

  for (const item of days) {
    const date = new Date(year, 11, item.day); // December (0-indexed month 11)
    const dayOfWeek = date.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    const columnIndex = dayOfWeek - 1; // 0 = Mon .. 4 = Fri
    const mondayOffset = dayOfWeek - 1;
    const weekStart = new Date(year, 11, item.day - mondayOffset);
    const key = weekStart.toISOString().slice(0, 10);

    const row = weeks.get(key) ?? [null, null, null, null, null];
    row[columnIndex] = item;
    weeks.set(key, row);
  }

  return Array.from(weeks.values());
}

function FestiveBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Large corner snowflake */}
      <g
        transform="translate(88 86)"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="text-amber-500/20"
      >
        <path d="M0-22v44M-22 0h44M-15.5-15.5l31 31M15.5-15.5l-31 31" />
        <path d="m-4-16 4 4 4-4M-4 16l4-4 4 4M-16-4l4 4-4 4M16-4l4 4-4 4" />
      </g>
      {/* Twinkling stars */}
      <path
        d="M22 26l1.5 3.5L27 31l-3.5 1.5L22 36l-1.5-3.5L17 31l3.5-1.5L22 26Z"
        fill="currentColor"
        className="text-amber-400/40"
      />
      <path
        d="M96 24l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z"
        fill="currentColor"
        className="text-[#d82036]/25"
      />
    </svg>
  );
}

export default function AdventGrid({
  initialDays,
  initialOpenedRaw,
}: {
  initialDays: PublicDay[];
  initialOpenedRaw: string;
}) {
  const [days, setDays] = useState<PublicDay[]>(initialDays);
  const [loadingDay, setLoadingDay] = useState<number | null>(null);
  const [animatingDay, setAnimatingDay] = useState<number | null>(null);
  const openedRaw = useSyncExternalStore(
    subscribeToOpened,
    getOpenedSnapshot,
    () => initialOpenedRaw,
  );
  const opened = useMemo(() => parseOpened(openedRaw), [openedRaw]);

  useEffect(() => {
    const timers = days
      .filter((d) => d.status === "locked" && d.unlocksAt)
      .map((d) =>
        window.setTimeout(
          () => {
            setDays((prev) =>
              prev.map((p) =>
                p.day === d.day
                  ? { ...p, status: "ready", unlocksAt: undefined }
                  : p,
              ),
            );
          },
          Math.max(0, d.unlocksAt! - Date.now()),
        ),
      );
    return () => timers.forEach(window.clearTimeout);
  }, [days]);

  const handleReveal = async (dayNumber: number) => {
    setLoadingDay(dayNumber);
    setAnimatingDay(dayNumber);
    try {
      const res = await fetch("/api/advent/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day: dayNumber }),
      });

      if (!res.ok) return;
      const data = await res.json();

      saveOpened(dayNumber, { user: data.user, prize: data.prize });
      setDays((prev) =>
        prev.map((d) =>
          d.day === dayNumber
            ? { ...d, status: "revealed", user: data.user, prize: data.prize }
            : d,
        ),
      );
    } finally {
      setLoadingDay(null);
    }
  };

  const weeklyRows = groupDaysByWeekdayColumns(days);

  return (
    <div className="space-y-4">
      {/* Weekday column headers on desktop */}
      <div className="hidden lg:grid lg:grid-cols-5 gap-4 px-1">
        {WEEKDAY_COLUMNS.map((label) => (
          <div
            key={label}
            className="text-[11px] font-bold uppercase tracking-wider text-neutral-400"
          >
            {label}
          </div>
        ))}
      </div>

      {weeklyRows.map((weekSlots, weekIndex) => {
        const firstDay =
          weekSlots.find((slot) => slot !== null)?.day ?? weekIndex;

        return (
          <div
            key={firstDay}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
          >
            {weekSlots.map((item, colIndex) => {
              if (!item) {
                return (
                  <div
                    key={`spacer-${weekIndex}-${colIndex}`}
                    aria-hidden="true"
                    className="hidden lg:block h-44"
                  />
                );
              }

              const padded = formatDay(item.day);

              // State 1: Locked (Future Date)
              if (item.status === "locked") {
                return (
                  <div
                    key={item.day}
                    className="h-44 p-5 rounded-2xl bg-[#F6F6F6] flex flex-col justify-between text-neutral-400 cursor-not-allowed select-none"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-extrabold tracking-tight text-neutral-300">
                        {padded}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        {item.weekday}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-neutral-400">
                      {item.unlocksAt
                        ? "🎁 Opens today at 10:30am"
                        : `❄️ Unlocks ${item.weekday} ${item.day} Dec`}
                    </p>
                  </div>
                );
              }

              // State 2 & 3: 3D Flip Card (Wrapped Present -> Festive Unveiled Card)
              const local = opened[item.day];
              const isOpen = item.status === "revealed" || Boolean(local);
              const user = item.user ?? local?.user ?? null;
              const prize = item.prize ?? local?.prize ?? null;

              return (
                <div
                  key={item.day}
                  className="h-44"
                  style={{ perspective: "1000px" }}
                >
                  <div
                    className={`relative w-full h-full ${
                      animatingDay === item.day
                        ? "transition-transform duration-700 ease-in-out"
                        : ""
                    }`}
                    style={{
                      transformStyle: "preserve-3d",
                      WebkitTransformStyle: "preserve-3d",
                      transform: isOpen ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* Front Face: Gift-Wrapped Christmas Door */}
                    {!isOpen && (
                      <button
                        type="button"
                        disabled={loadingDay === item.day}
                        onClick={() => handleReveal(item.day)}
                        className="group absolute inset-0 w-full h-full p-5 rounded-2xl bg-gradient-to-br from-[#d82036] via-[#c4192e] to-[#991122] text-white shadow-lg shadow-[#d82036]/25 hover:brightness-110 text-left flex flex-col justify-between transition-[filter] duration-200 cursor-pointer"
                        style={{
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                        }}
                      >
                        {/* Vertical & Horizontal Gold Gift Ribbons */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-gradient-to-b from-amber-200/30 via-amber-300/45 to-amber-200/30"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 bg-gradient-to-r from-amber-200/25 via-amber-300/45 to-amber-200/25"
                        />

                        {/* Top Row */}
                        <div className="relative z-10 flex items-center justify-between w-full">
                          <span className="text-2xl font-extrabold tracking-tight drop-shadow-sm">
                            {padded}
                          </span>
                          {item.isToday ? (
                            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-300 text-[#111111] px-2.5 py-1 rounded-full shadow-sm">
                              ★ Today
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-100/90">
                              {item.weekday}
                            </span>
                          )}
                        </div>

                        {/* Bottom Row */}
                        <div className="relative z-10 flex items-center justify-between w-full">
                          <span className="text-sm font-bold tracking-wide drop-shadow-sm">
                            {loadingDay === item.day ? "Opening..." : "Unwrap"}
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-base text-amber-200 transition-transform duration-200 group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </div>
                      </button>
                    )}

                    {/* Back Face: Rich Festive Winner & Prize Card */}
                    <div
                      className="absolute inset-0 w-full h-full rounded-2xl shadow-md"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                    >
                      <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-[#fffdf7] via-[#fdf5e6] to-[#f8ecd4] overflow-hidden flex flex-col justify-between">
                        <FestiveBackdrop />

                        <div className="relative z-10 flex-1 p-5 flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d82036]">
                              {item.weekday} {padded} Dec
                            </span>
                            <span
                              aria-hidden="true"
                              className="text-base leading-none"
                            >
                              🎄
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <p
                              className="text-base font-extrabold tracking-tight text-[#111111] truncate"
                              title={user ?? ""}
                            >
                              {isOpen ? (user ?? "Unassigned") : ""}
                            </p>
                            <div
                              className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-full bg-[#166534] text-white shadow-sm"
                              title={prize ?? ""}
                            >
                              <span
                                aria-hidden="true"
                                className="text-xs shrink-0"
                              >
                                🎁
                              </span>
                              <span className="text-xs font-semibold truncate">
                                {isOpen ? (prize ?? "Mystery Prize") : ""}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
