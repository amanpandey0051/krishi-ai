"use client";

import { useChat } from "ai/react";
import { Send, Bot, User, ShieldCheck } from "lucide-react";
import VoiceControls from "./VoiceControls";

interface ChatPanelProps {
  analysisId?: string;
  crop?: string;
  suspectedDisease?: string;
  advisorySummary?: string;
  language?: "en" | "hi";
}

export default function ChatPanel({
  analysisId,
  crop = "tomato",
  suspectedDisease = "",
  advisorySummary = "",
  language = "en",
}: ChatPanelProps) {
  const { messages, input, handleInputChange, handleSubmit, setInput, isLoading, error } = useChat({
    api: "/api/chat",
    body: {
      analysisId,
      crop,
      suspectedDisease,
      advisorySummary,
      language,
    },
  });

  return (
    <div className="flex flex-col rounded-2xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-emerald-100 bg-emerald-50/70 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-emerald-700" />
          <div>
            <h3 className="text-sm font-semibold text-emerald-950">
              {language === "hi"
                ? "किसान सहायक चैट (RAG आधारित)"
                : "Follow-Up Farmer Assistant (RAG-Grounded)"}
            </h3>
            <p className="text-xs text-emerald-800">
              {language === "hi"
                ? "प्रबंधन, रोकथाम या सुरक्षा के बारे में पूछें"
                : "Ask about field sanitation, prevention, or official guidelines"}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 border border-emerald-200">
          <ShieldCheck className="h-3 w-3" />
          Source-Verified
        </span>
      </div>

      <div className="flex-1 space-y-3 p-4 max-h-96 overflow-y-auto bg-slate-50/50">
        {messages.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-6">
            {language === "hi"
              ? "उदाहरण: 'क्या मुझे निचली पत्तियां हटा देनी चाहिए?' या 'सिंचाई कैसे करें?'"
              : "Example: 'Should I prune lower leaves?' or 'How should I adjust irrigation?'"}
          </p>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-800 shadow-xs"
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[11px] opacity-75">
                {m.role === "user" ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                <span>{m.role === "user" ? "Farmer" : "Krishi AI"}</span>
              </div>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          </div>
        ))}

        {error && (
          <p className="text-xs text-red-600 bg-red-50 p-2 rounded">
            Error: {error.message || "Failed to fetch response."}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-3 space-y-2">
        <div className="flex items-center justify-between">
          <VoiceControls
            language={language}
            onTranscript={(transcript) =>
              setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
            }
          />
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={handleInputChange}
            placeholder={
              language === "hi"
                ? "अपना प्रश्न लिखें या माइक का उपयोग करें..."
                : "Type your follow-up question..."
            }
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50 transition"
          >
            <Send className="h-4 w-4" />
            <span>{isLoading ? "..." : "Ask"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
