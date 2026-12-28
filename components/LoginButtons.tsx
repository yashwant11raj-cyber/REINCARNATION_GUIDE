"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const providers = [
  { id: "google", label: "Continue with Google" },
  { id: "discord", label: "Continue with Discord" },
] as const;

export default function LoginButtons({ next }: { next: string }) {
  const [error, setError] = useState<string>();

  async function login(provider: "google" | "discord") {
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    // Without this, Google silently reuses the last account
    const queryParams: Record<string, string> = provider === "google" ? { prompt: "select_account" } : {};
    const { error } = await createClient().auth.signInWithOAuth({
      provider,
      options: { redirectTo, queryParams },
    });
    if (error) setError(error.message);
  }

  return (
    <div className="mt-6 flex max-w-xs flex-col gap-3">
      {providers.map((provider) => (
        <button
          key={provider.id}
          type="button"
          onClick={() => login(provider.id)}
          className="cursor-pointer rounded-md border border-line bg-surface px-4 py-3 font-semibold hover:bg-surface-2"
        >
          {provider.label}
        </button>
      ))}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
