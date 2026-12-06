import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  if (!supabaseAdmin) {
    return Response.json({ analyses: [], warning: "Supabase not configured." });
  }

  const { data, error } = await supabaseAdmin
    .from("crop_analyses")
    .select("id, crop, growth_stage, language, advisory_json, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ analyses: data ?? [] });
}
