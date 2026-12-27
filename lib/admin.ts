import { createClient } from "@/lib/supabase/server";

/** Checks the login with Supabase and the role in the database. */
export async function getAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { supabase, status: 401 as const };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();
  return { supabase, status: profile?.role === "admin" ? (200 as const) : (403 as const) };
}
