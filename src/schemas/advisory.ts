import { z } from "zod";

export const AdvisorySchema = z.object({
  crop: z.string(),
  suspectedDisease: z.string(),
  diagnosticStatus: z.enum([
    "possible",
    "uncertain",
    "image_insufficient",
    "needs_expert_confirmation",
  ]),
  confidenceLevel: z.enum(["low", "moderate", "high"]),
  visualEvidence: z.array(z.string()),
  alternativeExplanations: z.array(z.string()),
  weatherContext: z.array(z.string()),
  severityEstimate: z.enum([
    "mild",
    "moderate",
    "severe",
    "unable_to_estimate",
  ]),
  immediateActions: z.array(z.string()),
  organicManagement: z.array(z.string()),
  chemicalManagement: z.array(z.string()),
  prevention: z.array(z.string()),
  limitations: z.array(z.string()),
  sources: z.array(
    z.object({
      title: z.string(),
      url: z.string().optional(),
      page: z.number().optional(),
    })
  ),
});

export type AdvisoryOutput = z.infer<typeof AdvisorySchema>;
