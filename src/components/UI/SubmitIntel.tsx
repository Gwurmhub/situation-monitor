"use client";

import { useState } from "react";
import { Plus, Link, MessageSquare, FileText, X, Loader2 } from "lucide-react";

interface SubmitIntelProps {
  onSubmit?: (data: { type: string; content: string; extracted?: Record<string, unknown> }) => void;
}

export function SubmitIntel({ onSubmit }: SubmitIntelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"url" | "text" | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/intel-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResult(data.extracted);
        onSubmit?.({
          type: mode === "url" ? "article" : "note",
          content: input,
          extracted: data.extracted,
        });
      }
    } catch {
      setError("Failed to process. Check your OpenAI API key.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setMode(null);
    setInput("");
    setResult(null);
    setError(null);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 glass-panel-sm
          text-zinc-300 hover:text-white transition-all duration-300
          hover:border-white/15 active:scale-95"
      >
        <Plus size={18} strokeWidth={2} />
        <span className="text-sm font-medium">Add Intel</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 w-80 glass-panel p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-zinc-200">Submit Intelligence</h3>
        <button
          onClick={() => { setIsOpen(false); reset(); }}
          className="text-zinc-500 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {!mode && (
        <div className="space-y-2">
          <button
            onClick={() => setMode("url")}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left"
          >
            <Link size={16} className="text-zinc-400" />
            <div>
              <div className="text-xs font-medium text-zinc-300">Paste URL</div>
              <div className="text-[11px] text-zinc-500">Article or X post link</div>
            </div>
          </button>
          <button
            onClick={() => setMode("text")}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left"
          >
            <MessageSquare size={16} className="text-zinc-400" />
            <div>
              <div className="text-xs font-medium text-zinc-300">Manual Note</div>
              <div className="text-[11px] text-zinc-500">Type or paste raw text</div>
            </div>
          </button>
        </div>
      )}

      {mode && !result && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            {mode === "url" ? <Link size={12} /> : <FileText size={12} />}
            <span>{mode === "url" ? "Paste a URL" : "Enter text"}</span>
            <button onClick={reset} className="ml-auto text-zinc-600 hover:text-zinc-400">
              Change
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "url"
                ? "https://example.com/article..."
                : "HTS forces advanced into southern Aleppo countryside today..."
            }
            className="w-full h-24 bg-white/5 border border-white/10 rounded-lg p-3 text-xs text-zinc-300
              placeholder-zinc-600 resize-none focus:outline-none focus:border-white/20 transition-colors"
          />
          <button
            onClick={handleSubmit}
            disabled={loading || !input.trim()}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-orange-600/80 hover:bg-orange-600
              text-white text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              "Extract Intelligence"
            )}
          </button>
          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}
        </div>
      )}

      {result && (
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-green-500 mb-2">
            Extracted
          </div>
          {Object.entries(result).map(([key, value]) => (
            <div key={key} className="flex justify-between text-xs">
              <span className="text-zinc-500 capitalize">{key.replace(/([A-Z])/g, " $1")}</span>
              <span className="text-zinc-300 text-right max-w-[60%] truncate">
                {String(value)}
              </span>
            </div>
          ))}
          <div className="flex gap-2 mt-3">
            <button
              onClick={reset}
              className="flex-1 py-1.5 rounded-lg bg-white/5 text-zinc-400 text-xs hover:bg-white/10 transition-colors"
            >
              Submit Another
            </button>
            <button
              onClick={() => { setIsOpen(false); reset(); }}
              className="flex-1 py-1.5 rounded-lg bg-green-600/30 text-green-400 text-xs hover:bg-green-600/40 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
