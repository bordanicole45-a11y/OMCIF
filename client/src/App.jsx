import React, { useState, useEffect } from 'react';
import { LogOut, Plus, ChevronDown, ChevronUp, X, ShieldCheck, Sparkles } from 'lucide-react';
import LoginView from './components/LoginView.jsx';
import PortfolioCharts from './components/PortfolioCharts.jsx';
import GovernanceView from './components/GovernanceView.jsx';

const SECTORS = [
  'Agriculture',
  'Energy & Power',
  'Real Estate',
  'Healthcare & Life Sciences',
  'Infrastructure',
  'Water',
  'Cybersecurity',
  'Critical Minerals & Materials',
  'Consumer Staples & Essential Goods',
];

const TIERS = [
  'Tier 1 - Liquid Public Holdings',
  'Tier 2 - Credit & Fixed Income',
  'Tier 3 - Private Funds & Co-Investments',
  'Tier 4 - Direct Assets & Operating',
];

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('omcif_token') || '');
  const [member, setMember] = useState(null);
  const [activeTab, setActiveTab] = useState('portfolio');
  const [expandedId, setExpandedId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNgoDetails, setShowNgoDetails] = useState(false);
  const [contributeTarget, setContributeTarget] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
  const [newInv, setNewInv] = useState({
    name: '',
    sector: 'Agriculture',
    tier: 'Tier 1 - Liquid Public Holdings',
    amount: '',
    liquidity: 'T+2 Daily',
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch('/api/portfolio', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Session expired');
        return res.json();
      })
      .then((data) => setMember(data.member))
      .catch(() => {
        localStorage.removeItem('omcif_token');
        setToken('');
        setMember(null);
      });
  }, [token]);

  function handleLogin(newToken, memberData) {
    localStorage.setItem('omcif_token', newToken);
    setToken(newToken);
    setMember(memberData);
  }

  async function handleLogout() {
    await fetch('/api/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
    localStorage.removeItem('omcif_token');
    setToken('');
    setMember(null);
  }

  async function handleAddInvestment(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newInv),
      });
      const data = await res.json();
      if (res.ok) {
        setMember(data.member);
        setShowAddModal(false);
        setNewInv({
          name: '',
          sector: 'Agriculture',
          tier: 'Tier 1 - Liquid Public Holdings',
          amount: '',
          liquidity: 'T+2 Daily',
          details: '',
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleContribute(e) {
    e.preventDefault();
    if (!contributeTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/investments/${contributeTarget.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ addAmount: Number(contributeAmount) }),
      });
      const data = await res.json();
      if (res.ok) {
        setMember(data.member);
        setContributeTarget(null);
        setContributeAmount('');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!token || !member) {
    return <LoginView onLogin={handleLogin} />;
  }

  const { summary } = member;

  return (
    <div className="min-h-screen text-slate-900">
      {/* Minimal Top Bar */}
      <header className="glass-surface-strong sticky top-0 z-20 border-x-0 border-t-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-950 text-xs font-black text-white shadow-lg shadow-slate-900/20">O</span>
              <span className="text-sm font-black tracking-[0.22em] text-slate-900 uppercase">OMCIF</span>
            </div>
            <nav className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('portfolio')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === 'portfolio'
                    ? 'bg-slate-950 text-white shadow-md shadow-slate-900/15'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Portfolio
              </button>
              <button
                onClick={() => setActiveTab('governance')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === 'governance'
                    ? 'bg-slate-950 text-white shadow-md shadow-slate-900/15'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Governance
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1"><ShieldCheck className="w-3 h-3" /> Secure member space</div>
              <div className="text-xs font-medium text-slate-900">{member.fullName}</div>
              <div className="text-[11px] text-slate-500">{member.role}</div>
            </div>
            <button
              onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/80 border border-white/70 shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {activeTab === 'governance' ? (
          <GovernanceView />
        ) : (
          <>
            {/* Summary Header */}
            <div className="glass-surface-strong relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-wrap items-end justify-between gap-8">
              <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl pointer-events-none" />
              <div className="relative">
                <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-[0.18em]">
                  Member portfolio overview
                </p>
                <div className="flex items-center gap-2 mt-4"><Sparkles className="w-4 h-4 text-emerald-600" /><p className="text-sm font-medium text-slate-500">Total Portfolio Value</p></div>
                <div className="flex items-baseline gap-3 mt-1">
                  <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.05em] text-slate-950">
                    ${summary.totalValue.toLocaleString()}
                  </h1>
                  <span
                    className={`text-xs font-medium ${
                      summary.capitalGrowth >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {summary.capitalGrowth >= 0 ? '+' : ''}$
                    {summary.capitalGrowth.toLocaleString()} ({summary.capitalGrowthPct}%)
                  </span>
                </div>
              </div>

              <div className="relative flex items-end gap-5">
                <div className="hidden sm:block text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Portfolio health</p>
                  <p className="mt-1 text-sm font-semibold text-emerald-700">Diversified &amp; active</p>
                  <p className="text-[11px] text-slate-400 mt-1">Updated today</p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-1.5 bg-slate-950 hover:bg-emerald-700 text-white font-semibold px-5 py-3 rounded-xl text-xs transition-all shadow-lg shadow-slate-900/15"
                >
                  <Plus className="w-4 h-4" />
                  New Investment
                </button>
              </div>
            </div>

            {summary.deductionsTotal > 0 && (
              <div className="space-y-4">
                <div className="glass-surface-strong rounded-2xl p-5 sm:p-6">
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-4 text-center md:text-left">
                    <div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total balance</p><p className="text-2xl font-bold tracking-tight text-slate-950 mt-1">${summary.grossValue.toLocaleString()}</p></div>
                    <span className="hidden md:block text-slate-300 text-xl">−</span>
                    <div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">NGO debit</p><p className="text-2xl font-bold tracking-tight text-rose-600 mt-1">${summary.deductionsTotal.toLocaleString()}</p></div>
                    <span className="hidden md:block text-slate-300 text-xl">=</span>
                    <div className="rounded-xl bg-emerald-50/80 px-4 py-3"><p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Balance after debit</p><p className="text-2xl font-bold tracking-tight text-emerald-800 mt-1">${summary.totalValue.toLocaleString()}</p></div>
                  </div>
                  <button type="button" onClick={() => setShowNgoDetails((open) => !open)} className="mt-5 w-full flex items-center justify-between border-t border-white/70 pt-4 text-left text-xs font-bold text-slate-600 hover:text-slate-950"><span>{showNgoDetails ? 'Hide' : 'Show'} NGO contribution details</span><span className="text-lg leading-none">{showNgoDetails ? '−' : '+'}</span></button>
                  {showNgoDetails && <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                    {member.deductions.map((deduction) => (
                      <div key={deduction.id} className="rounded-xl border border-white/80 bg-white/45 p-4"><div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold text-slate-950">{deduction.name}</h3><span className="shrink-0 text-xs font-bold text-rose-600">−${deduction.amount.toLocaleString()}</span></div><p className="text-[11px] leading-relaxed text-slate-500 mt-2">{deduction.details}</p><a href={deduction.url} target="_blank" rel="noreferrer" className="inline-flex mt-3 text-[11px] font-bold text-emerald-700">Official site ↗</a></div>
                    ))}
                  </div>}
                </div>
              </div>
            )}

            {/* Simple 3-column metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-surface rounded-2xl p-5 hover:-translate-y-0.5 transition-transform">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Cost Basis</div>
                <div className="text-2xl font-semibold tracking-tight text-slate-950 mt-2">
                  ${summary.totalCostBasis.toLocaleString()}
                </div>
              </div>
              <div className="glass-surface rounded-2xl p-5 hover:-translate-y-0.5 transition-transform">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Distributions YTD</div>
                <div className="text-2xl font-semibold tracking-tight text-slate-950 mt-2">
                  ${summary.distributionsYTD.toLocaleString()}
                </div>
              </div>
              <div className="glass-surface rounded-2xl p-5 hover:-translate-y-0.5 transition-transform">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Risk Profile</div>
                <div className="text-base font-semibold text-slate-950 mt-2 leading-6">
                  {member.riskProfile}
                </div>
              </div>
            </div>

            {/* Charts */}
            <PortfolioCharts
              history={member.performanceHistory}
              allocation={summary.allocation}
            />

            {/* Holdings List */}
            <div className="glass-surface-strong rounded-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-white/70 flex items-center justify-between gap-4">
                <div>
                <h3 className="text-base font-semibold text-slate-950">
                  Holdings ({member.investments.length})
                </h3>
                <p className="text-xs text-slate-500 mt-1">Your diversified allocation across OMCIF investment sleeves</p>
                </div>
                <span className="hidden sm:inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">Live portfolio</span>
              </div>

              <div className="divide-y divide-slate-200">
                {member.investments.map((inv) => {
                  const gain = inv.currentValue - inv.costBasis;
                  const gainPct =
                    inv.costBasis > 0 ? ((gain / inv.costBasis) * 100).toFixed(1) : '0.0';
                  const isExpanded = expandedId === inv.id;

                  return (
                    <div key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <div
                        onClick={() => setExpandedId(isExpanded ? null : inv.id)}
                        className="px-6 py-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer"
                      >
                        <div className="min-w-[220px]">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-950">{inv.name}</span>
                            <span className="text-[10px] font-mono px-2 py-1 rounded-full bg-slate-900 text-white/90">
                              {inv.ticker}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {inv.sector} · {inv.tier || 'Tier 1'} · {inv.liquidity}
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right min-w-[100px]">
                            <div className="text-sm font-semibold text-slate-900">
                              ${inv.currentValue.toLocaleString()}
                            </div>
                            <div
                              className={`text-xs ${
                                gain >= 0 ? 'text-emerald-700' : 'text-rose-600'
                              }`}
                            >
                              {gain >= 0 ? '+' : ''}${gain.toLocaleString()} ({gainPct}%)
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setContributeTarget(inv);
                            }}
                            className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 border border-slate-200"
                          >
                            + Contribute
                          </button>

                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mx-4 mb-4 rounded-2xl px-5 py-4 bg-slate-950/[0.03] border border-white/70 text-xs text-slate-600 grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="md:col-span-2">
                            <span className="text-slate-400 block mb-1">Details</span>
                            {inv.details}
                          </div>
                          <div className="space-y-1">
                            <div>
                              <span className="text-slate-400">Units:</span> {inv.units}
                            </div>
                            <div>
                              <span className="text-slate-400">Cost Basis:</span> $
                              {inv.costBasis.toLocaleString()}
                            </div>
                            <div>
                              <span className="text-slate-400">Portfolio Income:</span> $
                              {inv.portfolioIncome.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </main>

      {/* New Investment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddInvestment}
            className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">New Investment</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
              <input
                type="text"
                required
                value={newInv.name}
                onChange={(e) => setNewInv({ ...newInv, name: e.target.value })}
                placeholder="e.g. West Coast Clean Energy Note"
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sector</label>
                <select
                  value={newInv.sector}
                  onChange={(e) => setNewInv({ ...newInv, sector: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
                >
                  {SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Amount ($)</label>
                <input
                  type="number"
                  min="100"
                  required
                  value={newInv.amount}
                  onChange={(e) => setNewInv({ ...newInv, amount: e.target.value })}
                  placeholder="2500"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Investment Tier
              </label>
              <select
                value={newInv.tier}
                onChange={(e) => setNewInv({ ...newInv, tier: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
              <textarea
                rows="2"
                value={newInv.details}
                onChange={(e) => setNewInv({ ...newInv, details: e.target.value })}
                placeholder="Brief description..."
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg text-sm"
            >
              {submitting ? 'Allocating...' : 'Confirm Allocation'}
            </button>
          </form>
        </div>
      )}

      {/* Contribute Modal */}
      {contributeTarget && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleContribute}
            className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-sm shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Add Contribution</h3>
              <button
                type="button"
                onClick={() => setContributeTarget(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Adding capital to <strong className="text-slate-900">{contributeTarget.name}</strong>
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Amount ($)</label>
              <input
                type="number"
                min="50"
                required
                value={contributeAmount}
                onChange={(e) => setContributeAmount(e.target.value)}
                placeholder="1000"
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg text-sm"
            >
              {submitting ? 'Updating...' : 'Add Contribution'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
