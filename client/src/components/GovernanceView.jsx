import React from 'react';
import { ShieldAlert, Scale, FileText, Lock } from 'lucide-react';

export default function GovernanceView() {
  return (
    <div className="space-y-6">
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex gap-4 items-start">
        <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-amber-300">
            Important Return &amp; Risk Disclosure
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            OMCIF does <strong>not</strong> promise fixed annual returns. All figures reflect
            actual <strong>member returns</strong>, <strong>portfolio income</strong>,{' '}
            <strong>annual distributions</strong>, and <strong>capital growth</strong>, which may
            fluctuate and can be negative depending on market conditions, fees, and liquidity.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400">
            <Scale className="w-5 h-5" />
            <h4 className="text-sm font-semibold text-white">Committee Governance</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            The investment committee governs the pooled capital, enforces quorum and recusal rules,
            records dissent, and approves allocations across public and private sleeves.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-sky-400">
            <Lock className="w-5 h-5" />
            <h4 className="text-sm font-semibold text-white">Liquidity &amp; Windows</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Public stocks and bonds settle T+2 daily. Real estate, agriculture, and infrastructure
            sleeves operate on quarterly, semi-annual, or annual redemption windows.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400">
            <FileText className="w-5 h-5" />
            <h4 className="text-sm font-semibold text-white">Member Agreement</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Contributions, valuation dates, management fees, and distribution schedules are
            governed by the OMCIF Member Agreement and Investment Policy Statement.
          </p>
        </div>
      </div>
    </div>
  );
}
