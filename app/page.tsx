import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { OPENED_COOKIE } from "@/lib/opened-doors";
import { getPublicCalendar } from "@/lib/advent-store";
import AdventGrid from "@/components/AdventGrid";
import SnowfallBackground from "@/components/SnowfallBackground";
import FestiveStreetBackdrop from "@/components/FestiveStreetBackdrop";

async function CalendarSection() {
  await connection();
  const { year, days } = await getPublicCalendar();
  const openedRaw = (await cookies()).get(OPENED_COOKIE)?.value ?? "";

  return (
    <>
      <header className="relative mb-8 rounded-3xl bg-slate-950/55 px-6 py-7 backdrop-blur-[2px] ring-1 ring-white/10">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.75)]">
          18 days of prizes <span className="text-[#ff3b52]">AND</span> daily
          winners.
        </h1>
        <p className="mt-3 max-w-2xl text-base md:text-lg text-slate-100 [text-shadow:0_1px_8px_rgba(0,0,0,0.75)]">
          Every weekday up to Christmas Eve unlocks a random winner and a prize.
          Could it be you? Check back each day to see if your name has been
          drawn, and what prize you’ve won!
        </p>
      </header>

      <AdventGrid initialDays={days} initialOpenedRaw={openedRaw} />
    </>
  );
}

export default function AdventCalendarPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <FestiveStreetBackdrop />
      <SnowfallBackground />

      <main className="relative z-20 max-w-7xl mx-auto px-6 py-12 md:py-16">
        <Suspense
          fallback={
            <div className="py-12 text-sm text-slate-200">
              Loading calendar...
            </div>
          }
        >
          <CalendarSection />
        </Suspense>
      </main>
    </div>
  );
}
