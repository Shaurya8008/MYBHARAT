import React from 'react';
import {
  HeartPulse,
  Clock,
  Lock,
  Database,
  Volume2,
  VolumeX,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { StepNavigator } from './StepNavigator';
import { ViewportSwitcher } from './ViewportSwitcher';

interface HeaderProps {
  activeStep: number;
  expandedCol: number | null;
  audioMuted: boolean;
  onToggleAudio: () => void;
  onResetDemo: () => void;
  onOpenHandoverModal: () => void;
  onStepSelect: (step: number) => void;
  onSetExpandedCol: (col: number | null) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeStep,
  expandedCol,
  audioMuted,
  onToggleAudio,
  onResetDemo,
  onOpenHandoverModal,
  onStepSelect,
  onSetExpandedCol,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40 px-3 py-2.5 lg:px-5">
      <div className="max-w-[1800px] mx-auto flex flex-col gap-2.5">
        {/* Row 1: Brand Title + USP Live Metrics + Audio/Reset Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center shadow-lg shadow-red-600/30 border border-red-400/30">
              <HeartPulse className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  My Bharat Hackathon 2026
                </span>
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-700/50">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  ABDM / ABHA Bridge Active
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white mt-0.5">
                SANJEEVANI-GRID{' '}
                <span className="text-slate-400 font-normal text-sm hidden md:inline">
                  // Golden Hour Emergency Triage & Referral Network
                </span>
              </h1>
            </div>
          </div>

          {/* Center USP Live Telemetry Badges */}
          <div className="hidden xl:flex items-center gap-3 bg-slate-950/90 border border-slate-800 px-3.5 py-1.5 rounded-xl">
            <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Door-to-Treatment</div>
                <div className="text-xs font-bold text-emerald-400">
                  &lt; 2 Mins <span className="text-slate-500 font-normal line-through">45m baseline</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
              <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Referral Ping-Pong</div>
                <div className="text-xs font-bold text-cyan-300">
                  0% Refusal <span className="text-slate-500 font-normal">(Handshake Lock)</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Offline Sync Integrity</div>
                <div className="text-xs font-bold text-amber-300">
                  100% <span className="text-slate-500 font-normal">(Zero Log Loss)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleAudio}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${
                audioMuted
                  ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  : 'bg-cyan-950/60 border-cyan-700/60 text-cyan-300 hover:bg-cyan-900/50'
              }`}
              title={audioMuted ? 'Unmute Audio Klaxon & Chimes' : 'Mute Sounds'}
            >
              {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
              <span className="hidden sm:inline">{audioMuted ? 'Muted' : 'Audio Live'}</span>
            </button>

            <button
              onClick={onOpenHandoverModal}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/50 flex items-center gap-1.5 transition"
              title="View Unified ABHA Golden-Hour Handover Record"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Handover Record</span>
            </button>

            <button
              onClick={onResetDemo}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5 transition"
              title="Reset Triage & Referral Simulation"
            >
              <RefreshCw className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>

        {/* Row 2: 4-Step Golden-Hour Flow Pipeline + Viewport Mode Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
          <StepNavigator activeStep={activeStep} onStepSelect={onStepSelect} />
          <ViewportSwitcher expandedCol={expandedCol} onSetExpandedCol={onSetExpandedCol} />
        </div>
      </div>
    </header>
  );
};

