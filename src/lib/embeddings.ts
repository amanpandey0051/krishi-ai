import { embed } from "ai";
import { embeddingModel } from "@/lib/gemini";

export const EXPECTED_EMBEDDING_DIMENSION = 768;

export async function generateQueryEmbedding(queryText: string): Promise<number[]> {
  const { embedding } = await embed({
    model: embeddingModel,
    value: queryText,
  });

  if (embedding.length !== EXPECTED_EMBEDDING_DIMENSION) {
    throw new Error(
      `Embedding dimension mismatch: expected ${EXPECTED_EMBEDDING_DIMENSION}, got ${embedding.length}`
    );
  }

  return embedding;
}
