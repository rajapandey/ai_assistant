import type { QueryResponse } from "../types";

type Props = {
  result: QueryResponse | null;
};

export default function ResultPanel({ result }: Props) {
  if (!result) return null;

  return (
    <section className="space-y-4">
      <div className="relative rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-3 sm:p-5 shadow-lg">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
        <div className="mb-3 flex items-center gap-2 border-b border-white/10 pb-2">
          <div className="h-1.5 w-1.5 rounded-full bg-white opacity-60 animate-pulse" />
          <span className="text-[10px] sm:text-xs uppercase tracking-widest text-zinc-300 font-semibold">System Output</span>
        </div>
        
        <p className="whitespace-pre-wrap text-xs sm:text-sm leading-relaxed text-zinc-100 font-mono tracking-tight">{result.answer}</p>
        
        {result.cache_hit ? (
          <p className="mt-3 text-[10px] sm:text-xs text-zinc-500 uppercase tracking-widest flex items-center gap-1">
            <span className="inline-block h-1 w-1 bg-zinc-500 rounded-full animate-pulse" /> Cached Data
          </p>
        ) : null}
      </div>

      <div className="space-y-3">
        <h3 className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
          <span className="h-[1px] w-4 bg-white/10" /> References <span className="h-[1px] flex-1 bg-white/10" />
        </h3>
        <ul className="space-y-3">
          {result.citations.map((citation, idx) => (
             <li
              key={`${citation.source_id}-${citation.chunk_index}-${idx}`}
              className="relative rounded-lg border border-white/10 bg-black/40 backdrop-blur-sm p-3 sm:p-4 transition hover:bg-white/5"
             >
              <div className="text-[10px] sm:text-xs text-zinc-300 font-semibold uppercase tracking-wide mb-2 flex flex-wrap gap-2 justify-between items-center bg-white/5 border border-white/5 px-2 py-1.5 rounded">
                <span className="break-all">{citation.source_id}</span>
                <span className="text-zinc-500 whitespace-nowrap">Block {citation.chunk_index}</span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400 font-mono border-t border-white/5 pt-2 tracking-tight">{citation.content}</p>
             </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
