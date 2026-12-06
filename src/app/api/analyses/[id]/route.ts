import { supabaseAdmin } from "@/lib/supabase";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!supabaseAdmin) {
    return Response.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data: analysis, error } = await supabaseAdmin
    .from("crop_analyses")
    .select("*, weather_snapshots(*)")
    .eq("id", id)
    .single();

  if (error || !analysis) {
    return Response.json({ error: "Analysis report not found." }, { status: 404 });
  }

  return Response.json({ analysis });
}
