"use client";

import {
  AlertCircle,
  CheckCircle2,
  Eye,
  ShieldAlert,
  BookOpen,
  FlaskConical,
  Sprout,
} from "lucide-react";
import { AdvisoryOutput } from "@/schemas/advisory";
import VoiceControls from "./VoiceControls";

interface AdvisoryCardProps {
  advisory: AdvisoryOutput;
  visualAnalysis?: string;
  language: "en" | "hi";
}

export default function AdvisoryCard({
  advisory,
  visualAnalysis,
  language,
}: AdvisoryCardProps) {
  const spokenSummary = [
    `${advisory.crop}: ${advisory.suspectedDisease}.`,
    `Status: ${advisory.diagnosticStatus.replace(/_/g, " ")}.`,
    `Immediate actions: ${advisory.immediateActions.join(". ")}.`,
    advisory.chemicalManagement.length > 0
      ? `Approved chemical guidance: ${advisory.chemicalManagement.join(". ")}.`
      : "No chemical dosage recommended without local KVK verification.",
  ].join(" ");

  const statusColors: Record<AdvisoryOutput["diagnosticStatus"], string> = {
    possible: "bg-amber-100 text-amber-900 border-amber-300",
    uncertain: "bg-slate-100 text-slate-800 border-slate-300",
    image_insufficient: "bg-rose-100 text-rose-900 border-rose-300",
    needs_expert_confirmation: "bg-purple-100 text-purple-900 border-purple-300",
  };

  return (
    <div className="space-y-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
      {/* Header & Status Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {advisory.crop} • Preliminary Assessment
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            {advisory.suspectedDisease}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                statusColors[advisory.diagnosticStatus]
              }`}
            >
              Status: {advisory.diagnosticStatus.replace(/_/g, " ")}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
              Confidence: {advisory.confidenceLevel}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
              Rough Severity: {advisory.severityEstimate.replace(/_/g, " ")}
            </span>
          </div>
        </div>

        <VoiceControls language={language} textToRead={spokenSummary} />
      </div>

      {/* Disclaimer Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <p>
          <strong>Decision-Support Notice:</strong> This AI report identifies visual possibilities
          and retrieves official agricultural guidelines. It is <strong>not</strong> a laboratory
          diagnosis. Verify with your local Krishi Vigyan Kendra (KVK) before applying chemicals.
        </p>
      </div>

      {/* Visual Evidence & Alternatives */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-2">
            <Eye className="h-4 w-4 text-emerald-600" />
            <span>Observable Visual Evidence</span>
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
            {advisory.visualEvidence.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-2">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <span>Alternative Non-Disease Explanations</span>
          </h3>
          {advisory.alternativeExplanations.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
              {advisory.alternativeExplanations.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">None listed.</p>
          )}
        </div>
      </div>

      {/* Weather Interpretation */}
      {advisory.weatherContext.length > 0 && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Weather & Environmental Assessment
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
            {advisory.weatherContext.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Immediate & Organic Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-950 mb-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            <span>Immediate Non-Chemical Actions</span>
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800">
            {advisory.immediateActions.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-lime-200 bg-lime-50/40 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-lime-950 mb-2">
            <Sprout className="h-4 w-4 text-lime-700" />
            <span>Cultural & Organic Management</span>
          </h3>
          {advisory.organicManagement.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800">
              {advisory.organicManagement.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">Follow general field sanitation steps.</p>
          )}
        </div>
      </div>

      {/* Grounded Chemical Guidance */}
      <div className="rounded-xl border border-slate-200 p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-2">
          <FlaskConical className="h-4 w-4 text-indigo-600" />
          <span>Source-Grounded Chemical Guidance</span>
        </h3>
        {advisory.chemicalManagement.length > 0 ? (
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800">
            {advisory.chemicalManagement.map((chem, idx) => (
              <li key={idx}>{chem}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-600 italic">
            No specific chemical dosage was verified in the retrieved official sources for this
            case. Consult your local KVK officer or follow official product labels.
          </p>
        )}
      </div>

      {/* Prevention & Limitations */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Long-Term Prevention</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
            {advisory.prevention.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Uncertainty & Diagnostic Limitations
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
            {advisory.limitations.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Citations */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-2">
          <BookOpen className="h-4 w-4 text-emerald-700" />
          <span>Retrieved Official References</span>
        </h3>
        {advisory.sources.length > 0 ? (
          <ul className="space-y-1 text-xs text-slate-700">
            {advisory.sources.map((src, idx) => (
              <li key={idx} className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-900">• {src.title}</span>
                {src.page && <span className="text-slate-500">(Page {src.page})</span>}
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 underline"
                  >
                    View Source
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500">
            No matching agricultural documents were retrieved from the vector database. Run{" "}
            <code className="bg-slate-100 px-1 py-0.5 rounded">npm run ingest</code> to populate
            ICAR/KVK guides.
          </p>
        )}
      </div>

      {/* Optional Raw VLM Log */}
      {visualAnalysis && (
        <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
          <summary className="cursor-pointer font-semibold text-slate-800">
            Inspect Raw Vision-Language Model Observation Log
          </summary>
          <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed">
            {visualAnalysis}
          </pre>
        </details>
      )}
    </div>
  );
}
