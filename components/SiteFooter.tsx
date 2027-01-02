import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <p className="mx-auto max-w-5xl px-4 py-6 text-sm text-muted">
        Isekai Grimoire is an unofficial, fan-made commentary and indexing project. It is not
        affiliated with or endorsed by any author, artist or publisher. Series titles and character
        names belong to their respective owners. No official artwork is hosted here. Please read
        series through official platforms.{" "}
        <Link href="/privacy" className="underline">Privacy and contact</Link>
      </p>
    </footer>
  );
}
