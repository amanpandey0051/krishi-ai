import { generateText, generateObject } from "ai";
import { visionModel, advisoryModel } from "@/lib/gemini";
import { visionPrompt } from "@/prompts/visionPrompt";
import { advisorySystemPrompt } from "@/prompts/advisoryPrompt";
import { AdvisorySchema, AdvisoryOutput } from "@/schemas/advisory";
import { WeatherSnapshot } from "@/lib/weather";
import { retrieveGuidance, RetrievedChunk } from "@/lib/rag";

export interface DiagnosisPipelineInput {
  imageBytes: Uint8Array;
  crop: string;
  growthStage?: string;
  symptoms?: string;
  weather?: WeatherSnapshot | null;
  language: "en" | "hi";
}

export interface DiagnosisPipelineResult {
  visualAnalysis: string;
  retrievedEvidence: RetrievedChunk[];
  advisory: AdvisoryOutput;
}

export async function runDiagnosisPipeline(
  input: DiagnosisPipelineInput
): Promise<DiagnosisPipelineResult> {
  // Stage 1: Vision VLM analysis (strictly visual observations, no dosage)
  const visualResponse = await generateText({
    model: visionModel,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `${visionPrompt}

Farmer-selected crop: ${input.crop}
Growth stage: ${input.growthStage || "Not specified"}
Farmer notes: ${input.symptoms || "None provided"}`,
          },
          {
            type: "image",
            image: input.imageBytes,
          },
        ],
      },
    ],
  });

  const visualAnalysis = visualResponse.text;

  // Stage 2: Construct bounded RAG retrieval query
  const retrievalQuery = [
    `Crop: ${input.crop}`,
    input.growthStage ? `Growth stage: ${input.growthStage}` : "",
    input.symptoms ? `Farmer symptoms: ${input.symptoms}` : "",
    `Visual findings: ${visualAnalysis.slice(0, 600)}`,
    "Identification, non-chemical management, approved chemical treatment, dosage, PHI, prevention",
  ]
    .filter(Boolean)
    .join(". ");

  // Stage 3: Vector similarity retrieval from agricultural knowledge base
  const retrievedEvidence = await retrieveGuidance({
    queryText: retrievalQuery,
    crop: input.crop,
    matchCount: 5,
  });

  const formattedEvidence =
    retrievedEvidence.length > 0
      ? retrievedEvidence
          .map(
            (chunk, idx) =>
              `[Source ${idx + 1}] Title: "${chunk.source_title}" | Page: ${
                chunk.page_number ?? "N/A"
              } | URL: ${chunk.source_url ?? "N/A"}
Content: ${chunk.content}`
          )
          .join("\n\n---\n\n")
      : "NO RETRIEVED SOURCES AVAILABLE. Do NOT recommend any chemical treatments or dosages.";

  // Stage 4: Guardrailed structured advisory generation validated with Zod
  const { object: advisory } = await generateObject({
    model: advisoryModel,
    schema: AdvisorySchema,
    system: advisorySystemPrompt,
    prompt: `Generate the structured crop advisory in ${
      input.language === "hi" ? "Hindi (Devanagari script)" : "English"
    }.

INPUT EVIDENCE PACKAGE:
- Selected Crop: ${input.crop}
- Growth Stage: ${input.growthStage || "Not specified"}
- Farmer-Described Symptoms: ${input.symptoms || "None provided"}
- Weather Context: ${
      input.weather
        ? input.weather.summary
        : "Weather data unavailable for this request."
    }

VISION MODEL OBSERVATIONS:
${visualAnalysis}

RETRIEVED OFFICIAL AGRICULTURAL PASSAGES:
${formattedEvidence}

Remember:
- If no retrieved source explicitly gives a chemical dosage/product for this crop & suspected issue, keep chemicalManagement as [] and state this limitation clearly.
- Only include sources in the sources array that actually appear in the RETRIEVED OFFICIAL AGRICULTURAL PASSAGES above.`,
  });

  // Stage 5: Server-side guardrail verification on sources
  const allowedTitles = new Set(retrievedEvidence.map((e) => e.source_title.toLowerCase()));
  const verifiedSources =
    retrievedEvidence.length === 0
      ? []
      : advisory.sources.filter((s) => allowedTitles.has(s.title.toLowerCase()));

  const finalAdvisory: AdvisoryOutput = {
    ...advisory,
    // Enforce empty chemicalManagement if no retrieved passages existed
    chemicalManagement: retrievedEvidence.length === 0 ? [] : advisory.chemicalManagement,
    sources: verifiedSources,
  };

  return {
    visualAnalysis,
    retrievedEvidence,
    advisory: finalAdvisory,
  };
}
