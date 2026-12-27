import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminDashboard, { type AdminSeries } from "@/components/admin/AdminDashboard";
import { getAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage() {
  const { supabase, status } = await getAdmin();
  if (status !== 200) redirect("/");

  const { data, error } = await supabase.from("series").select("id, title, format_list").order("title");
  if (error) throw new Error(error.message);

  return (
    <>
      <h1 className="font-display text-3xl font-bold">Admin drafter</h1>
      <p className="mt-2 text-muted">Draft with AI, check every chapter number, then publish.</p>
      <AdminDashboard series={data as AdminSeries[]} />
    </>
  );
}
