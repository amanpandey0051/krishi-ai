"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, ArrowUpRight, Sprout, PlusCircle } from "lucide-react";

interface AnalysisRecord {
  id: string;
  crop: string;
  growth_stage: string | null;
  language: string;
  created_at: string;
  advisory_json: {
    suspectedDisease?: string;
    diagnosticStatus?: string;
    confidenceLevel?: string;
  };
}

export default function DashboardPage() {
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/analyses");
        const data = await res.json();
        setAnalyses(data.analyses ?? []);
        if (data.warning) setWarning(data.warning);
      } catch {
        setWarning("Could not load history.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Crop Analysis History</h1>
          <p className="text-sm text-slate-600">
            Review previously generated multimodal diagnostics and open follow-up sessions.
          </p>
        </div>
        <Link
          href="/diagnose"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Diagnosis</span>
        </Link>
      </div>

      {warning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          {warning} Configure Supabase credentials in <code className="font-mono">.env.local</code>{" "}
          to persist diagnosis history across sessions.
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading saved analyses...</p>
      ) : analyses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <Sprout className="h-10 w-10 text-emerald-600 mx-auto" />
          <h2 className="text-lg font-semibold text-slate-800">No saved analyses yet</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Run your first crop leaf analysis to generate a grounded advisory report.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {analyses.map((item) => (
            <Link
              key={item.id}
              href={`/advisory/${item.id}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-400 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="uppercase font-semibold text-emerald-700">{item.crop}</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                  {item.advisory_json?.suspectedDisease || "Assessment Report"}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Status: {item.advisory_json?.diagnosticStatus?.replace(/_/g, " ") || "possible"} •
                  Confidence: {item.advisory_json?.confidenceLevel || "low"}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
                <span>Open Full Advisory & Chat</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
