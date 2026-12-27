"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** undefined while checking, null when logged out, otherwise the user id. */
export function useUser() {
  const [userId, setUserId] = useState<string | null>();

  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return userId;
}
