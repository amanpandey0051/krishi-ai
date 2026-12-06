"use client";

import { CloudRain, Thermometer, Droplets, AlertTriangle } from "lucide-react";
import { WeatherSnapshot } from "@/lib/weather";

interface WeatherCardProps {
  weather: WeatherSnapshot | null;
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  if (!weather) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        No weather snapshot attached. Weather provides supporting environmental context only.
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-4 ${
        weather.isSimulated
          ? "border-amber-300 bg-amber-50/70"
          : "border-sky-200 bg-sky-50/60"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
          <CloudRain className="h-4 w-4 text-sky-600" />
          <span>Environmental Weather Context</span>
        </h3>
        {weather.isSimulated ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            <AlertTriangle className="h-3 w-3" />
            SIMULATED VIVA WEATHER
          </span>
        ) : (
          <span className="rounded-full bg-sky-200/70 px-2.5 py-0.5 text-xs font-medium text-sky-900">
            Open-Meteo Live Snapshot
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 my-3">
        <div className="rounded-lg bg-white p-2.5 border border-slate-100">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Thermometer className="h-3.5 w-3.5 text-orange-500" />
            <span>Temperature</span>
          </div>
          <p className="text-base font-bold text-slate-800 mt-0.5">
            {weather.temperatureC ?? "N/A"}°C
          </p>
        </div>

        <div className="rounded-lg bg-white p-2.5 border border-slate-100">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Droplets className="h-3.5 w-3.5 text-blue-500" />
            <span>Humidity</span>
          </div>
          <p className="text-base font-bold text-slate-800 mt-0.5">
            {weather.humidityPercent ?? "N/A"}%
          </p>
        </div>

        <div className="rounded-lg bg-white p-2.5 border border-slate-100">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <CloudRain className="h-3.5 w-3.5 text-indigo-500" />
            <span>Precipitation</span>
          </div>
          <p className="text-base font-bold text-slate-800 mt-0.5">
            {weather.precipitationMm ?? 0} mm
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-600">{weather.summary}</p>
    </div>
  );
}
