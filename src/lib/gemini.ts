import { google } from "@ai-sdk/google";

export const visionModel = google("gemini-3.5-flash-lite");
export const advisoryModel = google("gemini-3.5-flash-lite");
export const chatModel = google("gemini-3.5-flash-lite");
export const embeddingModel = google.textEmbeddingModel("gemini-embedding-001", {
  outputDimensionality: 768,
});
