import Link from "next/link";

export default function SimulatorLink({ slug }: { slug: string }) {
  return (
    <Link
      href={`/series/${slug}/simulator`}
      className="mt-4 inline-block rounded-md bg-accent px-4 py-2 font-semibold text-on-accent"
    >
      Test your survival odds in this world →
    </Link>
  );
}
