import { supabaseAdmin } from "@/lib/supabase";
import { generateQueryEmbedding } from "@/lib/embeddings";

export interface RetrievedChunk {
  id: number;
  content: string;
  source_title: string;
  source_url?: string | null;
  page_number?: number | null;
  crop?: string | null;
  disease?: string | null;
  similarity: number;
}

export async function retrieveGuidance(params: {
  queryText: string;
  crop: string;
  disease?: string | null;
  matchCount?: number;
}): Promise<RetrievedChunk[]> {
  if (!supabaseAdmin) {
    console.warn("Supabase not configured; returning empty RAG chunks.");
    return [];
  }

  try {
    const queryEmbedding = await generateQueryEmbedding(params.queryText);

    // First attempt: filter by crop (and disease if provided)
    const { data, error } = await supabaseAdmin.rpc("match_agricultural_documents", {
      query_embedding: queryEmbedding,
      match_count: params.matchCount ?? 5,
      filter_crop: params.crop.toLowerCase(),
      filter_disease: params.disease ? params.disease : null,
    });

    if (error) {
      console.error("Supabase RPC error:", error.message);
      return [];
    }

    // Fallback: if strict disease filter yields 0 results, retry with crop filter only
    if ((!data || data.length === 0) && params.disease) {
      const fallback = await supabaseAdmin.rpc("match_agricultural_documents", {
        query_embedding: queryEmbedding,
        match_count: params.matchCount ?? 5,
        filter_crop: params.crop.toLowerCase(),
        filter_disease: null,
      });
      return (fallback.data as RetrievedChunk[]) ?? [];
    }

    return (data as RetrievedChunk[]) ?? [];
  } catch (err) {
    console.error("RAG retrieval failure:", err);
    return [];
  }
}
