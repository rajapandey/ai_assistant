import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import ChatPage from "./pages/ChatPage";
import IngestPage from "./pages/IngestPage";

export default function App() {
  return (
    <div className="min-h-screen bg-black bg-grid-cyber px-2 sm:px-4 lg:px-8 py-4 sm:py-6 font-mono relative selection:bg-cyan-500/30 selection:text-black">
      <div className="absolute inset-0 scanline z-50 pointer-events-none opacity-40 mix-blend-screen" />
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-600/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />

      <main className="mx-auto w-full relative z-10 flex flex-col min-h-[90vh]">
        <header className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cyber-panel border border-cyan-400/20 backdrop-blur-3xl bg-[#020406]/80 px-4 sm:px-6 py-4 shadow-[0_0_30px_rgba(0,243,255,0.1)] relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent pointer-events-none group-hover:via-cyan-400/60 transition-all duration-500" />

          <div className="w-full sm:w-auto text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-sans font-bold tracking-[0.2em] uppercase neon-text">SYSTEM.TERMINAL</h1>
            <p className="text-xs sm:text-sm text-cyan-600/80 uppercase tracking-[0.3em] mt-1">:: Neural Link Established ::</p>
          </div>

          <nav className="flex w-full sm:w-auto gap-2 justify-center sm:justify-end bg-cyan-950/20 p-1.5 rounded-none border border-cyan-400/10 cyber-panel-reverse">
            <NavLink
              to="/chat"
              className={({ isActive }) =>
                `flex-1 sm:flex-none text-center relative px-4 sm:px-6 py-2 text-xs sm:text-sm font-semibold uppercase tracking-widest transition-all duration-300 ${isActive
                  ? "neon-border text-cyan-400 bg-cyan-900/40"
                  : "text-cyan-600/60 hover:text-cyan-400 hover:bg-cyan-900/20 border border-transparent"
                }`
              }
            >
              [ C.H.A.T ]
            </NavLink>
            <NavLink
              to="/ingest"
              className={({ isActive }) =>
                `flex-1 sm:flex-none text-center relative px-4 sm:px-6 py-2 text-xs sm:text-sm font-semibold uppercase tracking-widest transition-all duration-300 ${isActive
                  ? "neon-border text-cyan-400 bg-cyan-900/40"
                  : "text-cyan-600/60 hover:text-cyan-400 hover:bg-cyan-900/20 border border-transparent"
                }`
              }
            >
              [ U.P.L.I.N.K ]
            </NavLink>
          </nav>
        </header>

        <div className="bg-[#020406]/80 backdrop-blur-2xl neon-border p-2 sm:p-4 cyber-panel relative flex-1 flex flex-col shadow-2xl overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-[-100%] w-[50%] h-[2px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent blur-sm rotate-[10deg] animate-[shimmer_4s_infinite]" />
          </div>
          <Routes>
            <Route path="/" element={<Navigate to="/chat" replace />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/ingest" element={<IngestPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
