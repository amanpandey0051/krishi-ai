"use client";

import { useState } from "react";
import ChatPanel from "@/components/ChatPanel";

export default function ChatbotStandalonePage() {
  const [crop, setCrop] = useState("tomato");
  const [language, setLanguage] = useState<"en" | "hi">("en");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Agricultural Knowledge Assistant (RAG Chat)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Ask crop-health, preventive management, or official ICAR/KVK guideline questions directly.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Select Crop</label>
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="tomato">Tomato</option>
            <option value="potato">Potato</option>
            <option value="wheat">Wheat</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value === "hi" ? "hi" : "en")}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
          </select>
        </div>
      </div>

      <ChatPanel crop={crop} language={language} />
    </div>
  );
}
