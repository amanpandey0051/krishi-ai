"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AdvisoryCard from "@/components/AdvisoryCard";
import WeatherCard from "@/components/WeatherCard";
import ChatPanel from "@/components/ChatPanel";
import { AdvisoryOutput } from "@/schemas/advisory";
import { WeatherSnapshot } from "@/lib/weather";

export default function AdvisoryDetailPage() {
  const params = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [advisory, setAdvisory] = useState<AdvisoryOutput | null>(null);
  const [visualReport, setVisualReport] = useState<string>("");
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [language, setLanguage] = useState<"en" | "hi">("en");

  useEffect(() => {
    async function fetchDetail() {
      try {
        const res = await fetch(`/api/analyses/${params.id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load advisory");

        const rec = data.analysis;
        setAdvisory(rec.advisory_json);
        setVisualReport(rec.visual_report);
        setLanguage(rec.language === "hi" ? "hi" : "en");

        const w = rec.weather_snapshots?.[0];
        if (w) {
          setWeather({
            temperatureC: w.temperature,
            humidityPercent: w.humidity,
            precipitationMm: w.precipitation,
            forecastTime: w.forecast_time,
            isSimulated: w.is_simulated,
            summary: `Recorded at ${w.forecast_time}: ${w.temperature}°C, ${w.humidity}% RH, ${w.precipitation} mm rain.`,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load report.");
      } finally {
        setLoading(false);
      }
    }
    if (params.id) fetchDetail();
  }, [params.id]);

  if (loading) return <p className="text-sm text-slate-500">Loading advisory report...</p>;
  if (error || !advisory) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600">{error || "Report not found."}</p>
        <Link href="/dashboard" className="text-sm text-emerald-700 underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to History</span>
      </Link>

      <WeatherCard weather={weather} />
      <AdvisoryCard advisory={advisory} visualAnalysis={visualReport} language={language} />
      <ChatPanel
        analysisId={params.id}
        crop={advisory.crop}
        suspectedDisease={advisory.suspectedDisease}
        advisorySummary={JSON.stringify(advisory)}
        language={language}
      />
    </div>
  );
}
