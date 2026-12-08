import React from 'react';

interface ViewportSwitcherProps {
  expandedCol: number | null;
  onSetExpandedCol: (col: number | null) => void;
}

export const ViewportSwitcher: React.FC<ViewportSwitcherProps> = ({
  expandedCol,
  onSetExpandedCol,
}) => {
  return (
    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
      <button
        onClick={() => onSetExpandedCol(null)}
        className={`px-2.5 py-1 rounded-md font-medium transition ${
          expandedCol === null ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
        }`}
      >
        3-Col Split View
      </button>
      <button
        onClick={() => onSetExpandedCol(1)}
        className={`px-2 py-1 rounded-md font-medium transition ${
          expandedCol === 1 ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        1. PHC App
      </button>
      <button
        onClick={() => onSetExpandedCol(2)}
        className={`px-2 py-1 rounded-md font-medium transition ${
          expandedCol === 2 ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        2. Ambulance
      </button>
      <button
        onClick={() => onSetExpandedCol(3)}
        className={`px-2 py-1 rounded-md font-medium transition ${
          expandedCol === 3 ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        3. ER Wall TV
      </button>
    </div>
  );
};

