"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { createClient } from "@/lib/supabase/client";

const style = "cursor-pointer rounded-md border border-line px-3 py-2 text-sm hover:bg-surface-2";

export default function AuthButton() {
  const userId = useUser();
  const pathname = usePathname();

  if (userId === undefined) return null;
  if (userId) {
    return (
      <button type="button" className={style} onClick={() => createClient().auth.signOut({ scope: "local" })}>
        Log out
      </button>
    );
  }
  return (
    <Link href={`/login?next=${encodeURIComponent(pathname === "/login" ? "/" : pathname)}`} className={style}>
      Log in
    </Link>
  );
}
