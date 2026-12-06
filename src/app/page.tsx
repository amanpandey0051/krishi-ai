import Link from "next/link";
import {
  Camera,
  CloudSun,
  BookCheck,
  Languages,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-8 sm:p-12 text-white shadow-lg">
        <div className="max-w-3xl space-y-5">
          <span className="inline-block rounded-full bg-emerald-700/80 border border-emerald-500/40 px-3.5 py-1 text-xs font-semibold tracking-wide uppercase">
            Multimodal GenAI + RAG Decision Support
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Evidence-Grounded Crop Disease Detection & Advisory
          </h1>
          <p className="text-base sm:text-lg text-emerald-100 leading-relaxed">
            Combine leaf photography, real-time local weather context, and verified ICAR/KVK
            agricultural manuals to receive cautious, source-cited management guidance in English
            and Hindi.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/diagnose"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-900 shadow hover:bg-emerald-50 transition"
            >
              <span>Start Leaf Analysis</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-800/50 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 transition"
            >
              <span>View Past Reports</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 inline-flex rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
            <Camera className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900">1. Cautious Vision AI</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Extracts observable lesion colours, patterns, and image quality caveats using Gemini
            Vision without faking lab certainty.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 inline-flex rounded-xl bg-sky-100 p-2.5 text-sky-700">
            <CloudSun className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900">2. Weather Context</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Fetches live Open-Meteo temperature, humidity, and rain probability—plus a clearly
            labeled viva weather simulator.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 inline-flex rounded-xl bg-amber-100 p-2.5 text-amber-700">
            <BookCheck className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900">3. ICAR/KVK RAG Search</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Retrieves passages from indexed agricultural bulletins via Supabase pgvector so every
            chemical dose is citation-backed.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 inline-flex rounded-xl bg-purple-100 p-2.5 text-purple-700">
            <Languages className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-slate-900">4. Bilingual Voice & Chat</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Supports Hindi and English speech input, read-aloud advisories, and RAG-grounded
            follow-up Q&A.
          </p>
        </div>
      </section>

      {/* Safety Guardrail Notice */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <ShieldCheck className="h-8 w-8 text-emerald-700 shrink-0" />
        <div className="text-sm text-emerald-950">
          <p className="font-semibold">Built with Strict Agricultural Safety Guardrails</p>
          <p className="text-emerald-800 mt-0.5">
            Zod schema validation and prompt guardrails ensure the assistant never invents
            unverified pesticide dosages, clearly communicates uncertainty, and directs farmers to
            local KVK officers when official guidance is unavailable.
          </p>
        </div>
      </section>
    </div>
  );
}
