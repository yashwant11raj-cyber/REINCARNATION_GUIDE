import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Simulator from "@/components/Simulator";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Survival Simulator" };

type Props = { params: Promise<{ slug: string }> };

export default async function SimulatorPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from("series").select("title").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();

  return (
    <>
      <Link href={`/series/${slug}`} className="text-sm text-accent underline">← {data.title}</Link>
      <h1 className="font-display mt-2 text-3xl font-bold">Survival Simulator</h1>
      <Simulator slug={slug} />
    </>
  );
}
