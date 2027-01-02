import Link from "next/link";
import LinkPending from "@/components/LinkPending";
import SeriesCard from "@/components/SeriesCard";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { SeriesSummary } from "@/lib/types";

// Invented titles, shown only while the database has no series
const samples: SeriesSummary[] = [
  { id: "1", slug: "a", title: "Sample: Villager of the Demon Forest", format_list: ["Manhwa", "Web Novel"], danger_rank: "S", emblem_type: "sword" },
  { id: "2", slug: "b", title: "Sample: The Alchemist's Second Life", format_list: ["Manga"], danger_rank: "C", emblem_type: "cauldron" },
  { id: "3", slug: "c", title: "Sample: Regression Archive", format_list: ["Web Novel"], danger_rank: "A", emblem_type: "book" },
  { id: "4", slug: "d", title: "Sample: Slow Life Cartographer", format_list: ["Manga", "Manhwa"], danger_rank: "F", emblem_type: "compass" },
];

async function loadSeries() {
  if (!supabaseUrl || !supabaseKey) {
    console.error("Supabase keys are missing. Check .env.local and restart.");
    return { series: [], error: "missing keys" };
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("series")
    .select("id, title, slug, format_list, danger_rank, emblem_type")
    .order("title");
  if (error) console.error(error.message);
  return { series: (data ?? []) as SeriesSummary[], error: error?.message };
}

export default async function HomePage() {
  const { series, error } = await loadSeries();
  const shown = series.length ? series : samples;

  return (
    <>
      <h1 className="font-display text-3xl font-bold">Your survival library</h1>
      <p className="mt-2 max-w-xl text-muted">
        Hidden skills, recipes, exploits and disaster timelines, shielded from spoilers.
      </p>
      {error && (
        <p role="alert" className="mt-4 rounded-md border border-line bg-surface-2 px-3 py-2 text-sm">
          The library could not be loaded. Please try again in a moment.
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {shown.map((item) =>
          series.length ? (
            <Link key={item.id} href={`/series/${item.slug}`} className="relative block rounded-r-xl">
              <SeriesCard series={item} />
              <LinkPending />
            </Link>
          ) : (
            <SeriesCard key={item.id} series={item} />
          ),
        )}
      </div>
    </>
  );
}
