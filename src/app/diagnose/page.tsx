"use client";

import { useState } from "react";
import {
  Upload,
  MapPin,
  Sliders,
  Loader2,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import VoiceControls from "@/components/VoiceControls";
import WeatherCard from "@/components/WeatherCard";
import AdvisoryCard from "@/components/AdvisoryCard";
import ChatPanel from "@/components/ChatPanel";
import { AdvisoryOutput } from "@/schemas/advisory";
import { WeatherSnapshot } from "@/lib/weather";

interface DiagnosisResponse {
  analysisId: string;
  visualAnalysis: string;
  weather: WeatherSnapshot | null;
  advisory: AdvisoryOutput;
  retrievedChunksCount: number;
}

export default function DiagnosePage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState("tomato");
  const [growthStage, setGrowthStage] = useState("vegetative");
  const [symptoms, setSymptoms] = useState("");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [consent, setConsent] = useState(false);

  // Location & Weather Simulator state
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [locStatus, setLocStatus] = useState<string>("");
  const [useSimulatedWeather, setUseSimulatedWeather] = useState(false);
  const [simTemp, setSimTemp] = useState(26);
  const [simHumidity, setSimHumidity] = useState(85);
  const [simRain, setSimRain] = useState(4);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResponse | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    if (selected) {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      setPreviewUrl(null);
    }
  }

  function detectLocation() {
    if (!("geolocation" in navigator)) {
      setLocStatus("Geolocation is not supported by your browser.");
      return;
    }
    setLocStatus("Requesting location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
        });
        setUseSimulatedWeather(false);
        setLocStatus(
          `Location captured (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`
        );
      },
      () => {
        setLocStatus("Location permission denied or unavailable. You may use the simulator below.");
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please upload or capture a clear crop leaf image.");
      return;
    }
    if (!consent) {
      setError("Please acknowledge the decision-support consent notice before proceeding.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("crop", crop);
      formData.append("growthStage", growthStage);
      formData.append("symptoms", symptoms);
      formData.append("language", language);

      if (useSimulatedWeather) {
        formData.append("isSimulatedWeather", "true");
        formData.append("simTemp", String(simTemp));
        formData.append("simHumidity", String(simHumidity));
        formData.append("simRain", String(simRain));
      } else if (coords) {
        formData.append("latitude", String(coords.lat));
        formData.append("longitude", String(coords.lon));
      }

      const res = await fetch("/api/diagnose", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Diagnosis request failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Multimodal Crop Leaf Diagnosis
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload a leaf photograph, select crop stage, and attach live or simulated weather context.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        {/* Left Column: Image Upload */}
        <div className="lg:col-span-5 space-y-4">
          <label className="block text-sm font-semibold text-slate-800">
            1. Crop Leaf Photograph (JPG, PNG, WebP • Max 8 MB)
          </label>

          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-6 cursor-pointer hover:bg-emerald-50 transition min-h-[240px]">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Selected crop leaf"
                className="max-h-56 rounded-xl object-contain"
              />
            ) : (
              <div className="text-center space-y-2">
                <Upload className="h-8 w-8 text-emerald-700 mx-auto" />
                <p className="text-sm font-medium text-emerald-950">
                  Click to upload or capture leaf photo
                </p>
                <p className="text-xs text-slate-500">
                  Ensure good lighting and focus on visible spots or lesions
                </p>
              </div>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {/* Language Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
            <span className="text-sm font-medium text-slate-700">Advisory Language</span>
            <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`rounded-md px-3 py-1 transition ${
                  language === "en" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage("hi")}
                className={`rounded-md px-3 py-1 transition ${
                  language === "hi" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
                }`}
              >
                हिंदी (Hindi)
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Crop Metadata, Weather & Consent */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                2. Select Crop *
              </label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              >
                <option value="tomato">Tomato (टमाटर)</option>
                <option value="potato">Potato (आलू)</option>
                <option value="wheat">Wheat (गेहूँ)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                3. Growth Stage
              </label>
              <select
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              >
                <option value="seedling">Seedling / Nursery</option>
                <option value="vegetative">Vegetative / Tillering</option>
                <option value="flowering">Flowering / Booting</option>
                <option value="fruiting">Fruiting / Grain Filling</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-semibold text-slate-800">
                4. Farmer-Observed Symptoms (Optional)
              </label>
              <VoiceControls
                language={language}
                onTranscript={(txt) =>
                  setSymptoms((prev) => (prev ? `${prev} ${txt}` : txt))
                }
              />
            </div>
            <textarea
              rows={2}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={
                language === "hi"
                  ? "उदाहरण: निचली पत्तियों पर भूरे गोल धब्बे और पीलापन..."
                  : "e.g., Dark brown rings on lower leaves spreading upward after morning dew..."
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          {/* Weather & Viva Simulator */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800">
                5. Local Weather Context
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={detectLocation}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-50"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Use Browser GPS</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUseSimulatedWeather((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    useSimulatedWeather
                      ? "border-amber-400 bg-amber-100 text-amber-900"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>{useSimulatedWeather ? "Using Viva Simulator" : "Viva Weather Simulator"}</span>
                </button>
              </div>
            </div>

            {locStatus && !useSimulatedWeather && (
              <p className="text-xs text-sky-800 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5" />
                <span>{locStatus}</span>
              </p>
            )}

            {useSimulatedWeather && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>
                    Simulated Weather Controls (Changes advisory context only, not image cues)
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <div>
                    <label className="font-medium text-slate-700">Temp: {simTemp}°C</label>
                    <input
                      type="range"
                      min={5}
                      max={45}
                      value={simTemp}
                      onChange={(e) => setSimTemp(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700">Humidity: {simHumidity}%</label>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={simHumidity}
                      onChange={(e) => setSimHumidity(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700">Rain: {simRain} mm</label>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      value={simRain}
                      onChange={(e) => setSimRain(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Consent Checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>
              I understand this tool provides AI-assisted decision support and is not a substitute
              for laboratory testing or official Krishi Vigyan Kendra (KVK) consultation.
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow hover:bg-emerald-800 disabled:opacity-60 transition"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analysing Image, Weather & Agricultural Documents...</span>
              </>
            ) : (
              <span>Run Multimodal Crop Diagnosis</span>
            )}
          </button>
        </div>
      </form>

      {/* Results Section */}
      {result && (
        <div className="space-y-6">
          <WeatherCard weather={result.weather} />
          <AdvisoryCard
            advisory={result.advisory}
            visualAnalysis={result.visualAnalysis}
            language={language}
          />
          <ChatPanel
            analysisId={result.analysisId}
            crop={result.advisory.crop}
            suspectedDisease={result.advisory.suspectedDisease}
            advisorySummary={JSON.stringify(result.advisory)}
            language={language}
          />
        </div>
      )}
    </div>
  );
}
