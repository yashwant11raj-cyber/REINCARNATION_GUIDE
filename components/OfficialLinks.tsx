import type { OfficialLink } from "@/lib/types";

// Only secure web links are shown. Which sites are official is checked by the admin.
function isLink(value: unknown): value is OfficialLink {
  const { label, url } = (value ?? {}) as Partial<OfficialLink>;
  return typeof label === "string" && typeof url === "string" && url.startsWith("https://");
}

export default function OfficialLinks({ links }: { links: unknown }) {
  const list = Array.isArray(links) ? links.filter(isLink) : [];
  if (!list.length) return null;

  return (
    <section aria-label="Official read links" className="mt-4">
      <h2 className="text-sm text-muted">Read it officially</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {list.map((link) => (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-md border border-accent px-3 py-2 text-sm font-semibold text-accent"
            >
              {link.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
