import type { Metadata } from "next";
import ProgressProvider from "@/components/ProgressProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Isekai Grimoire", template: "%s | Isekai Grimoire" },
  description:
    "Spoiler-safe survival guides for reincarnation, regression and system-based Manga, Manhwa and Web Novels.",
};

// Runs before the page is painted, so the saved theme does not flash.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <ProgressProvider>
          <SiteNav />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
          <SiteFooter />
        </ProgressProvider>
      </body>
    </html>
  );
}
