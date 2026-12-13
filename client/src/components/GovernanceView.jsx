import React from 'react';

export default function GovernanceView() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5 shadow-[0_16px_40px_rgba(180,130,40,0.08)] backdrop-blur-xl">
        <h3 className="text-sm font-semibold text-amber-900 mb-1">
          Important Return &amp; Risk Disclosure
        </h3>
        <p className="text-xs text-amber-800 leading-relaxed">
          OMCIF does <strong>not</strong> promise fixed annual returns. All figures reflect
          actual <strong>member returns</strong>, <strong>portfolio income</strong>,{' '}
          <strong>annual distributions</strong>, and <strong>capital growth</strong>, which may
          fluctuate and can be negative depending on market conditions, fees, and liquidity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <h4 className="text-sm font-semibold text-slate-900">Committee Governance</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            The investment committee governs the pooled capital, enforces quorum and recusal rules,
            records dissent, and approves allocations across public and private sleeves.
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <h4 className="text-sm font-semibold text-slate-900">Liquidity &amp; Windows</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Public stocks and bonds settle T+2 daily. Real estate, agriculture, and infrastructure
            sleeves operate on quarterly, semi-annual, or annual redemption windows.
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <h4 className="text-sm font-semibold text-slate-900">Member Agreement</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Contributions, valuation dates, management fees, and distribution schedules are
            governed by the OMCIF Member Agreement and Investment Policy Statement.
          </p>
        </div>
      </div>
    </div>
  );
}
