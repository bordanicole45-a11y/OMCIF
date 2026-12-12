import React, { useState, useEffect } from 'react';
import {
  LogOut,
  Plus,
  TrendingUp,
  Wallet,
  PieChart,
  Layers,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white tracking-tight">
                OMCIF Member Portal
              </div>
              <div className="text-xs text-slate-400">
                {member.fullName} · <span className="text-emerald-400">{member.role}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('portfolio')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'portfolio'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              Portfolio
            </button>
            <button
              onClick={() => setActiveTab('governance')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'governance'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              Governance &amp; Disclosures
            </button>
            <button
              onClick={handleLogout}
              className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {activeTab === 'governance' ? (
          <GovernanceView />
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Total Portfolio Value</span>
                  <Wallet className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-white">
                  ${summary.totalValue.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Cost Basis: ${summary.totalCostBasis.toLocaleString()}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Capital Growth</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div
                  className={`text-2xl font-bold ${
                    summary.capitalGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {summary.capitalGrowth >= 0 ? '+' : ''}$
                  {summary.capitalGrowth.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {summary.capitalGrowthPct >= 0 ? '+' : ''}
                  {summary.capitalGrowthPct}% net member return
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Distributions YTD</span>
                  <PieChart className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-bold text-white">
                  ${summary.distributionsYTD.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 mt-1">Portfolio income &amp; payouts</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Risk Profile</div>
                  <div className="text-sm font-semibold text-white">{member.riskProfile}</div>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="mt-3 w-full flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2 rounded-lg text-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  New Investment
                </button>
              </div>
            </div>

            {/* Charts */}
            <PortfolioCharts
              history={member.performanceHistory}
              allocation={summary.allocation}
            />

            {/* Detailed Investments Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Detailed Portfolio Investments ({member.investments.length})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Click any row to inspect sleeve details, liquidity, and portfolio income
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-800">
                {member.investments.map((inv) => {
                  const gain = inv.currentValue - inv.costBasis;
                  const gainPct =
                    inv.costBasis > 0 ? ((gain / inv.costBasis) * 100).toFixed(1) : '0.0';
                  const isExpanded = expandedId === inv.id;

                  return (
                    <div key={inv.id} className="hover:bg-slate-800/40 transition-colors">
                      <div
                        onClick={() => setExpandedId(isExpanded ? null : inv.id)}
                        className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer"
                      >
                        <div className="min-w-[220px]">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">{inv.name}</span>
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                              {inv.ticker}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {inv.sector} · {inv.tier || 'Tier 1'} · Liquidity: {inv.liquidity}
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="text-sm font-semibold text-white">
                              ${inv.currentValue.toLocaleString()}
                            </div>
                            <div
                              className={`text-xs ${
                                gain >= 0 ? 'text-emerald-400' : 'text-rose-400'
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
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-emerald-400 border border-slate-700"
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
                        <div className="px-5 pb-4 pt-1 bg-slate-950/50 border-t border-slate-800/60 text-xs text-slate-300 grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="md:col-span-2">
                            <span className="text-slate-400 block mb-1">Investment Thesis</span>
                            {inv.details}
                          </div>
                          <div className="space-y-1">
                            <div>
                              <span className="text-slate-400">Units Held:</span> {inv.units}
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
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddInvestment}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Add New Investment</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Investment Name</label>
              <input
                type="text"
                required
                value={newInv.name}
                onChange={(e) => setNewInv({ ...newInv, name: e.target.value })}
                placeholder="e.g. West Coast Clean Energy Note"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Sector</label>
                <select
                  value={newInv.sector}
                  onChange={(e) => setNewInv({ ...newInv, sector: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                >
                  {SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Amount ($)</label>
                <input
                  type="number"
                  min="100"
                  required
                  value={newInv.amount}
                  onChange={(e) => setNewInv({ ...newInv, amount: e.target.value })}
                  placeholder="2500"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Investment Tier</label>
              <select
                value={newInv.tier}
                onChange={(e) => setNewInv({ ...newInv, tier: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Details / Notes</label>
              <textarea
                rows="2"
                value={newInv.details}
                onChange={(e) => setNewInv({ ...newInv, details: e.target.value })}
                placeholder="Brief description of this allocation..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 rounded-lg text-sm"
            >
              {submitting ? 'Allocating...' : 'Confirm Allocation'}
            </button>
          </form>
        </div>
      )}

      {/* Contribute to Existing Investment Modal */}
      {contributeTarget && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleContribute}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Add Contribution</h3>
              <button
                type="button"
                onClick={() => setContributeTarget(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Adding capital to <strong className="text-white">{contributeTarget.name}</strong>
            </p>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Contribution Amount ($)</label>
              <input
                type="number"
                min="50"
                required
                value={contributeAmount}
                onChange={(e) => setContributeAmount(e.target.value)}
                placeholder="1000"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 rounded-lg text-sm"
            >
              {submitting ? 'Updating...' : 'Add Contribution'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
