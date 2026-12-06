import { streamText } from "ai";
import { chatModel } from "@/lib/gemini";
import { retrieveGuidance } from "@/lib/rag";
import { buildChatSystemPrompt } from "@/prompts/chatPrompt";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages = body.messages ?? [];
    const analysisId: string | undefined = body.analysisId;
    const cropContext: string = body.crop || "tomato";
    const diseaseContext: string = body.suspectedDisease || "";
    const advisorySummaryFromClient: string = body.advisorySummary || "";
    const language: string = body.language === "hi" ? "hi" : "en";

    const latestUserMessage = [...messages]
      .reverse()
      .find((m: { role: string }) => m.role === "user")?.content;

    if (!latestUserMessage || typeof latestUserMessage !== "string") {
      return Response.json({ error: "A user message is required." }, { status: 400 });
    }

    // Load stored analysis context if analysisId is available in Supabase
    let storedContext = advisorySummaryFromClient;
    let resolvedCrop = cropContext;
    let resolvedDisease = diseaseContext;

    if (analysisId && supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from("crop_analyses")
        .select("crop, visual_report, advisory_json")
        .eq("id", analysisId)
        .single();

      if (data) {
        resolvedCrop = data.crop || resolvedCrop;
        resolvedDisease = data.advisory_json?.suspectedDisease || resolvedDisease;
        storedContext = `Crop: ${data.crop}
Suspected Disease: ${resolvedDisease}
Visual Report: ${data.visual_report}
Advisory JSON: ${JSON.stringify(
          data.advisory_json
        )}`;
      }
    }

    // Fresh RAG retrieval specifically for the farmer's follow-up question
    const searchQuery = `${resolvedCrop} ${resolvedDisease} ${latestUserMessage}`.trim();
    const chunks = await retrieveGuidance({
      queryText: searchQuery,
      crop: resolvedCrop,
      matchCount: 4,
    });

    const formattedPassages = chunks
      .map(
        (c, idx) =>
          `[Source ${idx + 1}: ${c.source_title}, Page ${c.page_number ?? "N/A"}]
${c.content}`
      )
      .join("\n\n");

    const systemPrompt = buildChatSystemPrompt({
      language,
      analysisSummary: storedContext || `Crop: ${resolvedCrop}, Suspected issue: ${resolvedDisease}`,
      retrievedPassages: formattedPassages,
    });

    const result = streamText({
      model: chatModel,
      system: systemPrompt,
      messages,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Chat route error:", error);
    return Response.json({ error: "Unable to process follow-up chat." }, { status: 500 });
  }
}
