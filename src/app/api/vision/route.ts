import { generateText } from "ai";
import { visionModel } from "@/lib/gemini";
import { visionPrompt } from "@/prompts/visionPrompt";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("image");
    const crop = (form.get("crop") as string) || "Unknown";

    if (!(file instanceof File)) {
      return Response.json({ error: "Image file is required." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return Response.json({ error: "Unsupported format. Use JPG, PNG, or WebP." }, { status: 415 });
    }

    if (file.size > MAX_BYTES) {
      return Response.json({ error: "Image exceeds the 8 MB size limit." }, { status: 413 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());

    const result = await generateText({
      model: visionModel,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: `${visionPrompt}

Selected crop: ${crop}` },
            { type: "image", image: bytes },
          ],
        },
      ],
    });

    return Response.json({ analysis: result.text });
  } catch (error) {
    console.error("Vision analysis failed:", error);
    return Response.json({ error: "Unable to analyse image." }, { status: 500 });
  }
}
