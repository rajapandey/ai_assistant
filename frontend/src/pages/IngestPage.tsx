import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { ingestDocument } from "../api/client";
import { extractPdfText } from "../utils/extractPdfText";

function sanitizeSourceId(value: string): string {
  return value
    .toLowerCase()
    .replace(/\.pdf$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function buildSourceId(fileName?: string): string {
  const base = fileName ? sanitizeSourceId(fileName) : "";
  const suffix = Date.now().toString();
  return base ? `${base}-${suffix}` : `ingest-${suffix}`;
}

export default function IngestPage() {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handlePdfSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    setSelectedFiles((current) => {
      const next = [...current];
      for (const file of files) {
        const exists = next.some((item) => item.name === file.name && item.lastModified === file.lastModified);
        if (!exists) next.push(file);
      }
      return next;
    });

    try {
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        setStatus(`PROCESSING DATA CORE ${index + 1}/${files.length}: ${file.name}`);
        const extractedText = await extractPdfText(file);
        if (!extractedText) continue;

        const fileSection = `\n\n==[ DATA STREAM: ${file.name} ]==\n${extractedText}`;
        setContent((current) => `${current}${fileSection}`.trim());
      }
      setStatus(`UPLINK SECURED: ${files.length} DATA CORE(S) ADDED.`);
    } catch (error) {
      setStatus(`UPLINK FAILURE: ${(error as Error).message}`);
    } finally {
      event.target.value = "";
    }
  }

  function removeFile(target: File) {
    setSelectedFiles((current) =>
      current.filter((file) => !(file.name === target.name && file.lastModified === target.lastModified))
    );
  }

  async function handleIngest(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    setLoading(true);
    try {
      const sourceId = buildSourceId(selectedFiles[0]?.name);
      const response = await ingestDocument({ source_id: sourceId, text: content });
      setStatus(`SUCCESS: DEPLOYED ${response.chunks_created} BLOCKS IN SECTOR ${response.source_id}`);
    } catch (error) {
      setStatus(`SYSTEM ERROR: ${(error as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5 p-1 sm:p-2 lg:p-4 flex-1">
      <section className="flex-1 rounded-xl border border-white/10 bg-black/40 backdrop-blur-xl p-3 sm:p-6 shadow-xl relative flex flex-col overflow-hidden">
        {/* Subtle inner grid glow */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjMDAwMDAwMDAiPjwvcmVjdD4KPHBhdGggZD0iTTAgMEw4IDhaTTggMEwwIDhaIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS1vcGFjaXR5PSIwLjAyIiBzdHJva2Utd2lkdGg9IjEiPjwvcGF0aD4KPC9zdmc+')] opacity-50 pointer-events-none rounded-xl"></div>

        <div className="relative z-10 mb-4 rounded-lg border border-white/10 bg-white/5 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-zinc-300">
          <span className="font-bold uppercase tracking-widest mr-2 block sm:inline mb-1 sm:mb-0 text-white">Directive:</span>
          Compile data stream from target PDF cores or manual text input for neural ingestion.
        </div>

        <form onSubmit={handleIngest} className="relative z-10 space-y-4 flex-1 flex flex-col">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={handlePdfSelect}
            className="hidden"
          />

          <div className="flex-1 flex flex-col rounded-xl border border-white/10 bg-zinc-950/60 backdrop-blur-lg p-3 sm:p-4 shadow-lg focus-within:border-white/30 focus-within:bg-zinc-900/80 transition-all duration-300">
            {selectedFiles.length ? (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedFiles.map((file) => (
                  <div
                    key={`${file.name}-${file.lastModified}`}
                    className="inline-flex items-center gap-2 rounded border border-white/10 bg-white/5 px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs text-zinc-200 uppercase tracking-widest backdrop-blur-sm"
                  >
                    <span className="truncate max-w-[120px] sm:max-w-[200px]">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(file)}
                      className="ml-1 text-zinc-400 hover:text-white transition"
                      aria-label={`Remove ${file.name}`}
                    >
                      [X]
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <textarea
              rows={8}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="INITIALIZE DATA STREAM..."
              className="w-full flex-1 resize-y border-none bg-transparent p-2 sm:p-3 text-xs sm:text-sm text-zinc-100 outline-none placeholder:text-zinc-600 transition-all font-mono min-h-[150px]"
              required
            />

            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 border-t border-white/5 pt-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded border border-white/10 bg-white/5 backdrop-blur-sm px-4 py-2 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-widest text-zinc-300 transition hover:bg-white/10 hover:border-white/30 hover:text-white w-full sm:w-auto text-center"
              >
                + ATTACH DATA CORE
              </button>
              <button
                type="submit"
                disabled={loading || !content.trim()}
                className="group relative overflow-hidden rounded border border-white/20 bg-white/10 px-6 sm:px-8 py-2 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-widest text-white hover:bg-white/20 hover:border-white/40 transition duration-300 disabled:cursor-not-allowed disabled:border-white/5 disabled:bg-white/5 disabled:text-zinc-500 disabled:shadow-none w-full sm:w-auto text-center"
              >
                <span className="relative z-10">{loading ? "PROCESSING..." : "INITIATE ASSIMILATION"}</span>
                {!loading && <div className="absolute inset-0 -translate-x-full bg-white/20 group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />}
              </button>
            </div>
          </div>

          <p className="text-[10px] sm:text-xs text-zinc-500 uppercase tracking-widest text-center sm:text-right">System auto-generates sector identifiers.</p>
        </form>
      </section>

      {status ? (
        <p className={`rounded-lg border px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-mono shadow-lg backdrop-blur-md ${
          status.includes("ERROR") || status.includes("FAILURE") 
            ? "border-red-500/30 bg-red-950/40 text-red-200" 
            : "border-white/20 bg-zinc-900/80 text-zinc-200"
        }`}>
          <span className="font-bold mr-1 sm:mr-2 uppercase tracking-widest text-[10px] sm:text-xs text-white">&gt;&gt;</span> {status}
        </p>
      ) : null}
    </div>
  );
}
