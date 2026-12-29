"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthButton from "./AuthButton";
import LinkPending from "./LinkPending";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/", label: "Library" },
  { href: "/explore", label: "Explore" },
  { href: "/community", label: "Community" },
];

export default function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-line bg-surface">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3"
      >
        <Link href="/" className="font-display text-xl font-bold text-accent">
          Isekai Grimoire
        </Link>
        <div className="order-3 flex w-full gap-1 sm:order-none sm:ml-auto sm:w-auto">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-md px-3 py-2 text-sm ${
                  active ? "bg-surface-2 font-semibold text-text" : "text-muted hover:text-text"
                }`}
              >
                {link.label}
                <LinkPending />
              </Link>
            );
          })}
        </div>
        <div className="flex gap-2">
          <AuthButton />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
