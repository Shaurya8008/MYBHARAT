import React from 'react';
import { Mic } from 'lucide-react';

interface VoiceToTriageProps {
  isRecordingVoice: boolean;
  voiceTranscriptText: string;
  onSimulateVoice: () => void;
}

export const VoiceToTriage: React.FC<VoiceToTriageProps> = ({
  isRecordingVoice,
  voiceTranscriptText,
  onSimulateVoice,
}) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-rose-400" />
            Zero-Typing Hinglish Voice-to-Triage
          </div>
          <p className="text-[11px] text-slate-400">
            Dictate vitals hands-free while stabilizing patient
          </p>
        </div>
        <button
          onClick={onSimulateVoice}
          disabled={isRecordingVoice}
          className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow ${
            isRecordingVoice
              ? 'bg-rose-600 text-white animate-pulse'
              : 'bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white'
          }`}
        >
          <Mic className="w-4 h-4" />
          {isRecordingVoice ? 'Transcribing Hinglish...' : 'Mic: Speak Vitals'}
        </button>
      </div>

      {/* Animated Waveform or Transcript Output */}
      {(isRecordingVoice || voiceTranscriptText) && (
        <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
          {isRecordingVoice ? (
            <div className="flex items-center gap-2 text-rose-300 font-mono">
              <div className="flex items-end gap-1 h-4">
                <span className="w-1 h-3 bg-rose-500 animate-bounce" />
                <span className="w-1 h-4 bg-rose-400 animate-ping" />
                <span className="w-1 h-2 bg-rose-500 animate-bounce" />
                <span className="w-1 h-4 bg-rose-400 animate-pulse" />
              </div>
              <span>Listening to Medical Officer voice note...</span>
            </div>
          ) : (
            <div>
              <div className="text-[10px] font-bold uppercase text-emerald-400 mb-0.5">
                ✓ NLP Extracted Vitals & Symptoms:
              </div>
              <p className="text-slate-300 italic text-[11px] leading-relaxed">
                "{voiceTranscriptText}"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

