import { getPublicCalendar } from "@/lib/advent-store";
import AdventGrid from "@/components/AdventGrid";

export const dynamic = "force-dynamic";

export default async function AdventCalendarPage() {
  const { year, days } = await getPublicCalendar();

  return (
    <main className="min-h-screen bg-white text-[#111111]">
      {/* Top Accent Bar */}

      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        {/* Editorial Hero Header */}
        <header className="max-w-3xl mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#111111]">
            {days.length} Days <span className="text-[#d82036]">AND</span> Daily
            Winners.
          </h1>

          <p className="text-base md:text-lg text-neutral-600 mt-4 leading-relaxed">
            Every weekday up to Christmas Eve unlocks a random winner and a
            unique prize. Select an open tile to reveal who&apos;s won.
          </p>
        </header>

        {/* Weekday Advent Grid */}
        <AdventGrid initialDays={days} />
      </div>
    </main>
  );
}
