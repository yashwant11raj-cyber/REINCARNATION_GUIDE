import type { Metadata } from "next";
import RequestBoard from "@/components/RequestBoard";
import { discordInvite } from "@/lib/community";

export const metadata: Metadata = { title: "Community" };

export default function CommunityPage() {
  const invite = discordInvite(process.env.NEXT_PUBLIC_DISCORD_INVITE);

  return (
    <>
      <h1 className="font-display text-3xl font-bold">Community</h1>
      <p className="mt-2 text-muted">Vote for the series you want next, or report a problem.</p>
      {invite && (
        <a href={invite} target="_blank" rel="noopener noreferrer"
          className="mt-4 inline-block rounded-md border border-accent px-4 py-2 font-semibold text-accent">
          Join our Discord ↗
        </a>
      )}
      <RequestBoard />
    </>
  );
}
