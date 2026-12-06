import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.warn("Warning: Missing Supabase server environment variables. Persistence and RAG will fallback gracefully.");
}

// Server-only Supabase admin client (never import into client components)
export const supabaseAdmin = url && serviceKey
  ? createClient(url, serviceKey, {
      auth: { persistSession: false },
    })
  : null;
