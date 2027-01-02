import type { Metadata } from "next";
import Link from "next/link";
import LoginButtons from "@/components/LoginButtons";
import { safeNext } from "@/lib/redirect";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<{ next?: string | string[]; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;

  return (
    <>
      <h1 className="font-display text-3xl font-bold">Log in</h1>
      <p className="mt-2 text-muted">
        Needed only for voting and series requests. Reading needs no account.
      </p>
      {error && (
        <p role="alert" className="mt-4 rounded-md border border-accent bg-surface-2 p-3 text-sm">
          Login did not finish. Please try again.
        </p>
      )}
      <p className="mt-4 text-sm text-muted">
        Accounts are for people 18 and over. See what we store on the{" "}
        <Link href="/privacy" className="underline">privacy page</Link>.
      </p>
      <LoginButtons next={safeNext(typeof next === "string" ? next : null)} />
    </>
  );
}
