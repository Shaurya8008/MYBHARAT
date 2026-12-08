import React from 'react';
import { ChevronRight } from 'lucide-react';
import { WORKFLOW_STEPS } from '../../constants/steps';

interface StepNavigatorProps {
  activeStep: number;
  onStepSelect: (step: number) => void;
}

export const StepNavigator: React.FC<StepNavigatorProps> = ({ activeStep, onStepSelect }) => {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1 text-xs">
      {WORKFLOW_STEPS.map((item, idx) => {
        const isCurrent = activeStep === item.step;
        const isDone = activeStep > item.step;
        return (
          <React.Fragment key={item.step}>
            <button
              onClick={() => onStepSelect(item.step)}
              className={`group flex items-center gap-2 px-2.5 py-1 rounded-lg text-left transition border ${
                isCurrent
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200 shadow-sm shadow-cyan-500/20'
                  : isDone
                  ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  isCurrent
                    ? 'bg-cyan-400 text-slate-950'
                    : isDone
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {isDone ? '✓' : item.step}
              </span>
              <div>
                <div className="text-[11px] font-bold leading-tight whitespace-nowrap">{item.title}</div>
                <div className="text-[9px] text-slate-400 hidden sm:block">{item.sub}</div>
              </div>
            </button>
            {idx < WORKFLOW_STEPS.length - 1 && (
              <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0 hidden sm:block" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

