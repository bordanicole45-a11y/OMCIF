import React, { useState, useEffect } from 'react';
import { ChevronRight, LogOut, ChevronDown, ChevronUp, X, UserCircle } from 'lucide-react';
import LoginView from './components/LoginView.jsx';
import PortfolioCharts from './components/PortfolioCharts.jsx';
import CheckoutView from './components/CheckoutView.jsx';
import GovernanceView from './components/GovernanceView.jsx';



import ReviewPortal from './components/ReviewPortal.jsx';

function AdminLogin({ onLogin }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/login', {method:'POST', headers:{'Content-Type':'application/json'}, body});
      if (!response.ok) return setError('Sign-in failed. Check your admin credentials.');
      const {token,member} = await response.json();
      if (!member?.isAdmin) {
        await fetch('/api/logout', {method:'POST',headers:{Authorization:'Bearer ' + token}});
        return setError('This account has no admin access.');
      }
      onLogin(token,member);
    } catch { setError('Unable to reach the admin service.'); }
    finally { setBusy(false); }
  }
  return (
    <form autoComplete="off" className="glass-surface-strong space-y-5 rounded-3xl p-7" onSubmit={submit}>
      <h2 className="text-xl font-bold">Admin sign-in</h2>
      <label className="block font-medium">Username<input className="mt-2 block w-full rounded-xl border p-3" name="username" autoComplete="off" required /></label>
      <label className="block font-medium">Password<input className="mt-2 block w-full rounded-xl border p-3" name="password" type="password" autoComplete="off" required /></label>
      {error && <p role="alert" className="text-rose-800">{error}</p>}
      <button disabled={busy} className="rounded-xl bg-emerald-900 px-6 py-3 font-bold text-white">{busy ? 'Signing in…' : 'Open review queue'}</button>
    </form>
  );
}

export default function App() {
  const [token, setToken] = useState('');
  useEffect(() => {
    sessionStorage.removeItem('omcif_token');
    const resetRestoredPage = event => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener('pageshow', resetRestoredPage);
    return () => window.removeEventListener('pageshow', resetRestoredPage);
  }, []);
  const [member, setMember] = useState(null);
  const [activeTab, setActiveTab] = useState('portfolio');
  const [expandedId, setExpandedId] = useState(null);
  const [showNgoDetails, setShowNgoDetails] = useState(false);
  const profile = React.useRef(null);
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  function selectTheme(nextDark) {
    setDark(nextDark);
    localStorage.setItem('portfolio-theme', nextDark ? 'dark' : 'light');
  }
  const [contributeTarget, setContributeTarget] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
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
        setToken('');
        setMember(null);
      });
  }, [token]);

  function handleLogin(newToken, memberData) {
    setToken(newToken);
    setMember(memberData);
  }

  async function handleLogout() {
    await fetch('/api/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
    setToken('');
    setMember(null);
    profile.current?.close();
    setActiveTab('portfolio');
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

  if (/^\/admin\/?$/.test(location.pathname)) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-14">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <a href="/" className="font-bold tracking-widest text-emerald-950">OMCIF</a>
          <div className="flex items-center gap-5 text-sm font-semibold">
            <a href="/">Member portal</a>
            {token && <button className="rounded-xl border border-slate-300 bg-white px-4 py-2" onClick={handleLogout}>Sign out</button>}
          </div>
        </header>
        <div className="mb-5 rounded-3xl bg-gradient-to-br from-emerald-950 to-slate-950 p-7 text-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">Admin portal · Preview</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Verification requests</h1>
        </div>
        {!token ? <AdminLogin onLogin={handleLogin} /> : !member ? <p role="status">Checking access…</p>
          : member.isAdmin ? <ReviewPortal token={token} member={member} />
          : <p role="alert">This account has no admin access. Sign out to switch accounts.</p>}
      </main>
    );
  }

  if (!token || !member) {
    return <LoginView onLogin={handleLogin} />;
  }

  if (member.verificationOnly) {
    return <ReviewPortal key={member.id} token={token} member={member} onChange={setMember} logout={handleLogout} />;
  }

  const { summary } = member;
  const isChair = member.id === 'MEM-0001';
  const hasPortrait = isChair || member.id === 'committee-viewer' || member.id === 'LOCAL-COMMITTEE';
  const displayName = hasPortrait ? 'Carmen Marie Deyarmond' : member.fullName;
  const profileRole = hasPortrait ? 'Committee Chair' : member.role;
  const portrait = (
    <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-slate-800 text-white">
      {hasPortrait ? <img src="/carmen-portrait-1.jpg" alt="" className="h-full w-full object-cover object-[50%_28%] absolute inset-0" /> : <UserCircle size="50%" />}
    </span>
  );

  return (
    <div className="workspace min-h-screen text-slate-900" data-theme={dark ? "dark" : "light"}>
      {/* Minimal Top Bar */}
      <header className="glass-surface-strong sticky top-0 z-20 border-x-0 border-t-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 sm:gap-6">
            <img src="/omniflow-emerald.png" alt="Omniflow · OMCIF" className="portfolio-brand" />
            <nav className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('portfolio')}
                className={`px-2 sm:px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  activeTab === 'portfolio'
                    ? 'bg-slate-950 text-white shadow-md shadow-slate-900/15'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Portfolio
              </button>
              <button
                onClick={() => setActiveTab('governance')}
                className={`px-2 sm:px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  activeTab === 'governance'
                    ? 'bg-slate-950 text-white shadow-md shadow-slate-900/15'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Governance
              </button>
            </nav>
          </div>

          <button className="orb" type="button" aria-label="Dark mode" aria-pressed={dark}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => selectTheme(!dark)}>
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
              <defs><mask id="lunar"><rect width="32" height="32" fill="white"/><circle className="shadow-disc" cx="40" cy="9" r="10" fill="black"/></mask></defs>
              <circle className="sun-disc" cx="16" cy="16" r="7" fill="currentColor" mask="url(#lunar)"/>
              <g className="sun-rays" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                {Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+i*45+' 16 16)'} d="M16 2v3"/>)}
              </g>
            </svg>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-7 space-y-5">
        <button className="profile-entry" type="button" aria-haspopup="dialog" onClick={() => profile.current.showModal()}>
          <span className="profile-photo">{portrait}</span>
          <span><strong>{displayName}</strong><span className="profile-caption">View profile</span></span>
          <ChevronRight className="ml-auto shrink-0" />
        </button>
        <dialog ref={profile} aria-labelledby="profile-name" className="profile-sheet" onClick={e => { if (e.target === e.currentTarget) profile.current.close(); }}>
          <div className="min-h-full">
            <div className="flex items-center justify-between p-5">
              <strong>Profile</strong>
              <button aria-label="Close profile" className="theme-switch" onClick={() => profile.current.close()}><X size={20}/></button>
            </div>
            <div className="px-6 pb-8">
              <div className="relative aspect-[5/4] overflow-hidden rounded-2xl">{portrait}</div>
              <h2 id="profile-name" className="mt-6 text-3xl font-bold tracking-tight">{displayName}</h2>
              <dl className="my-6">
                {[['Role',profileRole],['Risk profile',member.riskProfile],['Holdings',member.investments.length]].map(([label,value]) =>
                  <div key={label} className="flex justify-between gap-5 border-b py-4 text-sm"><dt>{label}</dt><dd className="text-right font-bold">{value}</dd></div>)}
              </dl>
              <button onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-4 font-semibold text-white"><LogOut size={18}/> Sign out</button>
            </div>
          </div>
        </dialog>
        {member.review === 'approved' && <p role="status" className="rounded-xl bg-emerald-950 px-5 py-3 font-semibold text-white">{hasPortrait ? `Viewing ${displayName}’s portfolio` : `Welcome, ${displayName}. Shared sample portfolio`} · Read only.</p>}
        {activeTab === 'governance' ? (
          <GovernanceView />
        ) : activeTab === 'checkout' ? (
          <CheckoutView summary={summary} onBack={() => setActiveTab('portfolio')} />
        ) : (
          <>
            <section className="balance-banner flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">OMCIF · Portfolio</p>
                <h1 className="mt-5 text-base font-medium text-slate-300">Portfolio balance</h1>
                <div className="flex flex-wrap items-baseline gap-3 mt-1">
                  <p className="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight lg:text-5xl">
                    ${summary.totalValue.toLocaleString()}
                  </p>
                  <span
                    className={`text-xs font-medium ${
                      summary.capitalGrowth >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {summary.capitalGrowth >= 0 ? '+' : ''}$
                    {summary.capitalGrowth.toLocaleString()} ({summary.capitalGrowthPct}%)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('checkout')}
                className="self-end inline-flex items-center rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold tracking-wide text-slate-950 shadow-sm transition hover:bg-emerald-400"
              >
                CLAIM
              </button>
            </section>
            {member.isAdmin && <ReviewPortal token={token} member={member} />}

            {summary.deductionsTotal > 0 && (
              <div className="space-y-4">
                <div className="glass-surface-strong rounded-2xl p-5 sm:p-6">
                  <h2 className="text-xl font-bold tracking-tight">Illustrative balance breakdown</h2>
                  <dl className="mt-4 grid gap-3 tabular-nums md:grid-cols-3">
                    {[
                      ['Before contributions', summary.grossValue, 'text-slate-950'],
                      ['NGO contributions', -summary.deductionsTotal, 'text-rose-700'],
                      ['Remaining balance', summary.totalValue, 'text-emerald-800'],
                    ].map(([label, amount, color]) => (
                      <div key={label} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-4 last:bg-emerald-50 md:block">
                        <dt className="text-sm font-medium text-slate-600">{label}</dt>
                        <dd className={'text-xl font-bold tracking-tight md:mt-1 lg:text-2xl ' + color}>
                          {amount.toLocaleString('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0})}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <button type="button" aria-expanded={showNgoDetails} onClick={() => setShowNgoDetails((open) => !open)} className="mt-5 w-full flex items-center justify-between border-t border-white/70 pt-4 text-left text-xs font-bold text-slate-600 hover:text-slate-950"><span>{showNgoDetails ? 'Hide' : 'Show'} NGO contribution details</span><span className="text-lg leading-none">{showNgoDetails ? '−' : '+'}</span></button>
                  {showNgoDetails && <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                    {member.deductions.map((deduction) => (
                      <div key={deduction.id} className="rounded-xl border border-white/80 bg-white/45 p-4"><div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold text-slate-950">{deduction.name}</h3><span className="shrink-0 text-xs font-bold text-rose-600">−${deduction.amount.toLocaleString()}</span></div><p className="text-sm leading-relaxed text-slate-600 mt-2">{deduction.details}</p><a href={deduction.url} target="_blank" rel="noreferrer" className="inline-flex mt-3 text-[11px] font-bold text-emerald-700">Official site ↗</a></div>
                    ))}
                  </div>}
                </div>
              </div>
            )}

            <dl className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3 sm:divide-x sm:gap-0 sm:py-7">
              {[
                ['Cost basis', '$' + summary.totalCostBasis.toLocaleString()],
                ['Distributions this year', '$' + summary.distributionsYTD.toLocaleString()],
                ['Risk profile', member.riskProfile],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 sm:block sm:px-5">
                  <dt className="text-sm font-medium text-slate-600">{label}</dt>
                  <dd className="text-right text-lg font-bold leading-tight tracking-tight tabular-nums sm:mt-2 sm:text-left lg:text-xl">{value}</dd>
                </div>
              ))}
            </dl>

            {/* Charts */}
            <PortfolioCharts
              annualBalance={hasPortrait || member.sharedPreview ? summary.totalValue : null}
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
                <p className="text-sm text-slate-600 mt-1">Select a holding to see its cost, income and units.</p>
                </div>
                <span className="hidden sm:block text-right text-sm text-slate-600">Holdings value
                  <strong className="block text-xl tracking-tight tabular-nums text-slate-950">
                    ${member.investments.reduce((sum, item) => sum + item.currentValue, 0).toLocaleString()}
                  </strong>
                </span>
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
                        className="px-4 sm:px-6 py-5 grid gap-4 md:grid-cols-[1fr_auto] items-center cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <button type="button" aria-expanded={isExpanded} className="text-left text-base font-bold text-slate-950 hover:underline">{inv.name}</button>
                            {inv.ticker &&
                            <span className="text-[10px] font-mono px-2 py-1 rounded-full bg-slate-900 text-white/90">
                              {inv.ticker}
                            </span>}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {[inv.sector, inv.tier, inv.liquidity].filter(Boolean).join(' · ')}
                          </div>
                        </div>

                        <div className="flex flex-wrap justify-between items-center gap-3 sm:gap-6">
                          <div className="md:text-right min-w-[100px] tabular-nums">
                            <div className="text-lg font-bold text-slate-900">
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

                          {import.meta.env.DEV && member.isAdmin && <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setContributeTarget(inv);
                            }}
                            className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 border border-slate-200"
                          >
                            + Contribute
                          </button>}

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
