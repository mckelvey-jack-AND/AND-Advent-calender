import { Suspense } from "react";
import { connection } from "next/server";
import { getPublicCalendar } from "@/lib/advent-store";
import AdventGrid from "@/components/AdventGrid";

async function CalendarSection() {
  await connection();
  const { year, days } = await getPublicCalendar();

  return (
    <>
      <header className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#d82036] mb-4">
          <span className="h-2 w-2 rounded-full bg-[#d82036]" />
          December {year}
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#111111]">
          {days.length} weekdays of prizes{" "}
          <span className="text-[#d82036]">AND</span> daily winners.
        </h1>

        <p className="text-base md:text-lg text-neutral-600 mt-4 leading-relaxed">
          Every weekday up to Christmas Eve unlocks a random winner and a prize.
          Select an open tile to reveal who&apos;s won.
        </p>
      </header>

      <AdventGrid initialDays={days} />

      <footer className="mt-16 pt-6 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500">
        <span>December {year} Advent Calendar</span>
        <span>
          {days.length} weekdays · {days.length} daily prizes
        </span>
      </footer>
    </>
  );
}

export default function AdventCalendarPage() {
  return (
    <main className="min-h-screen bg-white text-[#111111]">
      <div className="h-1.5 w-full bg-[#d82036]" />

      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <Suspense
          fallback={
            <div className="py-12 text-sm text-neutral-500">
              Loading calendar...
            </div>
          }
        >
          <CalendarSection />
        </Suspense>
      </div>
    </main>
  );
}
