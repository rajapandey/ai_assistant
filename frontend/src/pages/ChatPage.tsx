import { FormEvent, KeyboardEvent, useState } from "react";
import { queryAssistant } from "../api/client";
import ResultPanel from "../components/ResultPanel";
import type { QueryResponse } from "../types";

export default function ChatPage() {
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<string>("");
  const [result, setResult] = useState<QueryResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitQuestion() {
    setStatus("");
    setLoading(true);
    try {
      const response = await queryAssistant({ question, use_cache: true });
      setResult(response);
    } catch (error) {
      setStatus(`ERROR: ${(error as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleAsk(event: FormEvent) {
    event.preventDefault();
    await submitQuestion();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!loading && question.trim()) {
        void submitQuestion();
      }
    }
  }

  return (
    <div className="flex h-full flex-col gap-4 sm:gap-5 p-1 sm:p-2 lg:p-4 flex-1">
      <section className="flex-1 space-y-4 rounded-xl border border-white/10 bg-black/40 backdrop-blur-xl p-3 sm:p-6 shadow-xl relative flex flex-col overflow-hidden">
        {/* Subtle inner grid glow */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjMDAwMDAwMDAiPjwvcmVjdD4KPHBhdGggZD0iTTAgMEw4IDhaTTggMEwwIDhaIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS1vcGFjaXR5PSIwLjAyIiBzdHJva2Utd2lkdGg9IjEiPjwvcGF0aD4KPC9zdmc+')] opacity-50 pointer-events-none rounded-xl"></div>
        
        <div className="relative z-10 flex-1 overflow-auto">
          {!result ? (
            <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center h-full text-zinc-400">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full border border-white/20 flex items-center justify-center mb-4 relative bg-white/5 backdrop-blur-md">
                 <div className="absolute inset-0 rounded-full border-t border-white/50 animate-[spin_3s_linear_infinite]" />
                 <span className="text-white font-light text-xl sm:text-2xl opacity-70">?</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-zinc-300">Awaiting Query</p>
              <p className="text-[10px] sm:text-xs text-zinc-500 mt-2 uppercase px-4 tracking-wider">System ready for documentation access.</p>
            </div>
          ) : null}
          <ResultPanel result={result} />
        </div>
      </section>

      <form onSubmit={handleAsk} className="relative rounded-xl border border-white/10 bg-zinc-950/60 backdrop-blur-lg p-3 sm:p-4 shadow-lg focus-within:border-white/30 focus-within:bg-zinc-900/80 transition-all duration-300">
        <textarea
          id="question"
          rows={3}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="ENTER DIRECTIVE..."
          className="w-full resize-none border-none bg-transparent px-2 py-2 text-xs sm:text-sm text-zinc-100 outline-none placeholder:text-zinc-600 placeholder:uppercase placeholder:tracking-widest font-mono"
          required
        />
        <div className="mt-2 sm:mt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-2 border-t border-white/5 pt-3">
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-zinc-500 text-center sm:text-left flex flex-wrap justify-center sm:justify-start items-center gap-1">
            <kbd className="bg-white/5 text-zinc-300 px-1.5 py-0.5 rounded border border-white/10">ENTER</kbd> <span>EXECUTE</span>
            <kbd className="bg-white/5 text-zinc-300 px-1.5 py-0.5 rounded border border-white/10 ml-2">SHIFT+ENTER</kbd> <span>NEW LINE</span>
          </p>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="group relative overflow-hidden rounded border border-white/20 bg-white/10 px-6 py-2 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-widest text-white hover:bg-white/20 hover:border-white/40 transition duration-300 disabled:cursor-not-allowed disabled:border-white/5 disabled:bg-white/5 disabled:text-zinc-500 disabled:shadow-none w-full sm:w-auto"
          >
            <span className="relative z-10">{loading ? "PROCESSING..." : "TRANSMIT"}</span>
            {!loading && <div className="absolute inset-0 -translate-x-full bg-white/20 group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />}
          </button>
        </div>
      </form>

      {status ? (
        <p className="rounded-lg border border-white/20 bg-zinc-900/80 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-mono text-zinc-200 shadow-lg">
          <span className="font-bold mr-1 sm:mr-2 uppercase tracking-widest text-[10px] sm:text-xs text-white">Alert:</span> {status}
        </p>
      ) : null}
    </div>
  );
}
