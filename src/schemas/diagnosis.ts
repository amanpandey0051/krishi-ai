import { z } from "zod";

export const DiagnosisStateSchema = z.object({
  crop: z.string().min(1),
  growthStage: z.string().optional(),
  visualObservations: z.array(z.string()),
  candidateDiseases: z.array(
    z.object({
      name: z.string(),
      evidence: z.array(z.string()),
      uncertainty: z.string(),
    })
  ),
  imageQuality: z.enum(["good", "limited", "poor"]),
  farmerSymptoms: z.string().optional(),
  weather: z
    .object({
      temperatureC: z.number().optional(),
      humidityPercent: z.number().optional(),
      precipitationMm: z.number().optional(),
      forecastSummary: z.string().optional(),
      isSimulated: z.boolean().optional(),
    })
    .optional(),
});

export type DiagnosisState = z.infer<typeof DiagnosisStateSchema>;
