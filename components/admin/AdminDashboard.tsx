"use client";

import { useState } from "react";
import type { Format } from "@/lib/types";
import DraftForm from "./DraftForm";
import ReviewQueue from "./ReviewQueue";

export type AdminSeries = { id: string; title: string; format_list: Format[] };

export default function AdminDashboard({ series }: { series: AdminSeries[] }) {
  const [version, setVersion] = useState(0); // bump to reload the queue

  if (!series.length) {
    return (
      <p className="mt-6">
        No series yet. Add one with <code>supabase/07_add_series_template.sql</code>, then refresh.
      </p>
    );
  }
  return (
    <>
      <DraftForm series={series} onSaved={() => setVersion((value) => value + 1)} />
      <ReviewQueue series={series} version={version} />
    </>
  );
}
