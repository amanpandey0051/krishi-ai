import fs from "fs";
import path from "path";
import pdf from "pdf-parse";
import { createClient } from "@supabase/supabase-js";
import { google } from "@ai-sdk/google";
import { embed } from "ai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey || !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  console.error("Missing required environment variables in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});

const embeddingModel = google.textEmbeddingModel("text-embedding-004");

function chunkText(text: string, maxWords = 550, overlapWords = 80): string[] {
  const cleaned = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const paragraphs = cleaned.split("\n\n");
  const chunks: string[] = [];
  let currentWords: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (currentWords.length + words.length > maxWords && currentWords.length > 0) {
      chunks.push(currentWords.join(" "));
      currentWords = currentWords.slice(-overlapWords);
    }
    currentWords.push(...words);
  }
  if (currentWords.length > 0) {
    chunks.push(currentWords.join(" "));
  }
  return chunks;
}

function parseMetadataFromHeader(rawText: string, fallbackCrop: string, filename: string) {
  const lines = rawText.split("\n").slice(0, 10);
  let source_title = filename.replace(/\.[^/.]+$/, "");
  let source_url: string | null = null;
  let crop = fallbackCrop;
  let disease: string | null = null;
  let published_date: string | null = null;
  let page_number = 1;

  for (const line of lines) {
    if (line.startsWith("Source Title:")) source_title = line.replace("Source Title:", "").trim();
    if (line.startsWith("Source URL:")) source_url = line.replace("Source URL:", "").trim();
    if (line.startsWith("Crop:")) crop = line.replace("Crop:", "").trim().toLowerCase();
    if (line.startsWith("Disease:")) disease = line.replace("Disease:", "").trim();
    if (line.startsWith("Published Date:")) published_date = line.replace("Published Date:", "").trim();
    if (line.startsWith("Page:")) page_number = parseInt(line.replace("Page:", "").trim(), 10) || 1;
  }

  return { source_title, source_url, crop, disease, published_date, page_number };
}

async function processFile(filePath: string, cropFolder: string) {
  const ext = path.extname(filePath).toLowerCase();
  const filename = path.basename(filePath);
  let fullText = "";

  if (ext === ".pdf") {
    const buffer = fs.readFileSync(filePath);
    const parsed = await pdf(buffer);
    fullText = parsed.text;
  } else if (ext === ".txt" || ext === ".md") {
    fullText = fs.readFileSync(filePath, "utf-8");
  } else {
    return;
  }

  const meta = parseMetadataFromHeader(fullText, cropFolder, filename);
  const chunks = chunkText(fullText);

  console.log(`Ingesting [${meta.source_title}] (${chunks.length} chunks)...`);

  for (let i = 0; i < chunks.length; i++) {
    const content = chunks[i];
    const { embedding } = await embed({
      model: embeddingModel,
      value: content,
    });

    const { error } = await supabase.from("agricultural_documents").insert({
      content,
      source_title: meta.source_title,
      source_url: meta.source_url,
      page_number: meta.page_number + i,
      crop: meta.crop,
      disease: meta.disease,
      language: "en",
      published_date: meta.published_date,
      embedding,
    });

    if (error) {
      console.error(`Failed inserting chunk ${i + 1} of ${filename}:`, error.message);
    }
  }
}

async function main() {
  const kbRoot = path.join(process.cwd(), "knowledge-base");
  if (!fs.existsSync(kbRoot)) {
    console.error("knowledge-base directory not found.");
    process.exit(1);
  }

  const crops = fs.readdirSync(kbRoot);
  for (const crop of crops) {
    const cropDir = path.join(kbRoot, crop);
    if (!fs.statSync(cropDir).isDirectory()) continue;

    const files = fs.readdirSync(cropDir);
    for (const file of files) {
      await processFile(path.join(cropDir, file), crop);
    }
  }
  console.log("Knowledge base ingestion completed.");
}

main().catch((err) => {
  console.error("Ingestion error:", err);
  process.exit(1);
});
