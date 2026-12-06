"use client";

import { useState } from "react";
import { Mic, MicOff, Volume2, Square } from "lucide-react";

interface VoiceControlsProps {
  language: "en" | "hi";
  onTranscript?: (text: string) => void;
  textToRead?: string;
}

export default function VoiceControls({
  language,
  onTranscript,
  textToRead,
}: VoiceControlsProps) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  function startListening() {
    setVoiceError(null);
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        language === "hi"
          ? "इस ब्राउज़र में स्पीच रिकग्निशन उपलब्ध नहीं है। कृपया टाइप करें।"
          : "Speech recognition is not supported in this browser. Please use text input."
      );
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition: any = new SpeechRecognition();
      recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript && onTranscript) {
          onTranscript(transcript);
        }
      };
      recognition.onerror = () => {
        setVoiceError(
          language === "hi"
            ? "आवाज़ पहचानने में समस्या हुई। पुनः प्रयास करें।"
            : "Could not recognise speech. Please try again."
        );
        setListening(false);
      };
      recognition.onend = () => setListening(false);

      recognition.start();
    } catch {
      setVoiceError("Unable to start microphone.");
      setListening(false);
    }
  }

  function handleSpeak() {
    if (!textToRead) return;
    if (!("speechSynthesis" in window)) {
      setVoiceError("Text-to-speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        {onTranscript && (
          <button
            type="button"
            onClick={startListening}
            disabled={listening}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
              listening
                ? "border-red-300 bg-red-50 text-red-700 animate-pulse"
                : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span>
              {listening
                ? language === "hi"
                  ? "सुन रहा है..."
                  : "Listening..."
                : language === "hi"
                ? "बोलकर लिखें (हिंदी)"
                : "Speak Symptoms"}
            </span>
          </button>
        )}

        {textToRead && (
          <>
            {!speaking ? (
              <button
                type="button"
                onClick={handleSpeak}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-100 transition"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{language === "hi" ? "सलाह सुनें (Read Aloud)" : "Read Advisory Aloud"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopSpeaking}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100 transition"
              >
                <Square className="h-3.5 w-3.5" />
                <span>{language === "hi" ? "रोकें" : "Stop Audio"}</span>
              </button>
            )}
          </>
        )}
      </div>

      {voiceError && <p className="text-xs text-amber-700">{voiceError}</p>}
    </div>
  );
}
