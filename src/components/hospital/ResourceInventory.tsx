import React from 'react';
import { Lock } from 'lucide-react';
import { HospitalInventory, ReferralStatus } from '../../types';

interface ResourceInventoryProps {
  hospitalInventory: HospitalInventory;
  referralStatus: ReferralStatus;
  abhaId: string;
}

export const ResourceInventory: React.FC<ResourceInventoryProps> = ({
  hospitalInventory,
  referralStatus,
  abhaId,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Live ER Resource Inventory (Auto-Locked via Handshake)
        </span>
        {referralStatus === 'LOCKED' && (
          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
            <Lock className="w-3 h-3" /> Reserved for {abhaId.slice(-9)}
          </span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
          <div className="text-[10px] text-slate-400">Trauma Beds</div>
          <div className="text-lg font-black text-cyan-400 font-mono">
            {hospitalInventory.traumaBeds}
          </div>
          {referralStatus === 'LOCKED' && (
            <div className="text-[9px] text-emerald-400 font-bold">1 Locked</div>
          )}
        </div>
        <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
          <div className="text-[10px] text-slate-400">ICU Vents</div>
          <div className="text-lg font-black text-emerald-400 font-mono">
            {hospitalInventory.ventilators}
          </div>
          {referralStatus === 'LOCKED' && (
            <div className="text-[9px] text-emerald-400 font-bold">1 Locked</div>
          )}
        </div>
        <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
          <div className="text-[10px] text-slate-400">ASV Vials</div>
          <div className="text-lg font-black text-amber-400 font-mono">
            {hospitalInventory.asvVials}
          </div>
          <div className="text-[9px] text-slate-500">In Stock</div>
        </div>
        <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
          <div className="text-[10px] text-slate-400">O-Neg Units</div>
          <div className="text-lg font-black text-rose-400 font-mono">
            {hospitalInventory.bloodUnits}
          </div>
          <div className="text-[9px] text-slate-500">Crossmatched</div>
        </div>
      </div>
    </div>
  );
};

