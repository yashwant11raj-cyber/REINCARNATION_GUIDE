import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import OfficialLinks from "@/components/OfficialLinks";
import SeriesChecklist from "@/components/SeriesChecklist";
import SeriesNotes from "@/components/SeriesNotes";
import SpoilerBar from "@/components/SpoilerBar";
import { createClient } from "@/lib/supabase/server";
import type { SeriesSummary } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

const loadSeries = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("series")
    .select("id, title, slug, format_list, danger_rank, emblem_type, official_links")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as (SeriesSummary & { official_links: unknown }) | null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const series = await loadSeries((await params).slug);
  if (!series) return { title: "Series not found" };
  const title = `${series.title} survival guide`;
  const description = `Spoiler-safe survival notes for ${series.title}, shown only up to your chapter.`;
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function SeriesPage({ params }: Props) {
  const series = await loadSeries((await params).slug);
  if (!series) notFound();

  return (
    <>
      <h1 className="font-display text-3xl font-bold break-words">{series.title}</h1>
      <p className="mt-2 text-muted">
        {series.danger_rank}-Rank world · {series.format_list.join(", ")}
      </p>
      <OfficialLinks links={series.official_links} />
      <SpoilerBar slug={series.slug} formats={series.format_list} />
      <SeriesChecklist slug={series.slug} />
      <SeriesNotes slug={series.slug} />
    </>
  );
}
