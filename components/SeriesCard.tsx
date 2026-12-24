import type { DangerRank, SeriesSummary } from "@/lib/types";
import Emblem from "./Emblem";

const rankStyle: Record<DangerRank, string> = {
  S: "bg-red-700 text-white",
  A: "bg-orange-700 text-white",
  B: "bg-amber-400 text-black",
  C: "bg-lime-400 text-black",
  D: "bg-teal-700 text-white",
  E: "bg-sky-700 text-white",
  F: "bg-slate-600 text-white",
};

export default function SeriesCard({ series }: { series: Omit<SeriesSummary, "id" | "slug"> }) {
  return (
    <article className="grimoire-cover relative flex aspect-[5/8] flex-col rounded-r-xl rounded-l-sm border sm:aspect-[3/4] border-line border-l-8 border-l-accent p-3 shadow-lg">
      <div className="flex justify-end">
        <span
          className={`rounded-md px-2 py-1 text-xs font-bold ${rankStyle[series.danger_rank]}`}
          title="World danger rank"
        >
          {series.danger_rank}-Rank
        </span>
      </div>
      <Emblem type={series.emblem_type} className="m-auto h-2/5 w-2/5 text-accent" />
      <h3 className="font-display line-clamp-3 text-center text-base leading-snug font-bold break-words sm:text-lg">
        {series.title}
      </h3>
      <ul aria-label="Formats" className="mt-2 flex flex-wrap justify-center gap-1">
        {series.format_list.map((format) => (
          <li key={format} className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">
            {format}
          </li>
        ))}
      </ul>
    </article>
  );
}
