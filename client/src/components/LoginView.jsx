import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Building2,
  TrendingUp,
  Sprout,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

const DEMO_ACCOUNTS = [
  { username: 'admin', label: 'Carmen Marie Deyarmond', role: 'Committee Chair' },
  { username: 'amara.okafor', label: 'Amara Okafor', role: 'Founding Member' },
  { username: 'david.chen', label: 'David Chen', role: 'Committee Member' },
];

const BACKGROUND_SLIDES = [
  {
    id: 'real-estate',
    sector: 'Real Estate',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80',
    alt: 'Modern commercial and residential real estate architecture',
  },
  {
    id: 'stocks',
    sector: 'Equities & Stocks',
    image:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1920&q=80',
    alt: 'Financial markets and stock trading analytics',
  },
  {
    id: 'farming',
    sector: 'Sustainable Farming',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80',
    alt: 'Lush agricultural farmland at sunrise',
  },
  {
    id: 'offices',
    sector: 'Executive Governance',
    image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80',
    alt: 'Modern corporate meeting office and boardroom',
  },
];

const OMCIF_SLIDES = [
  {
    badge: 'What OMCIF Stands For',
    title: 'Omniflow Member Investment Fund',
    description:
      'A member-owned investment fund allocating capital across public markets, property, agriculture, and other long-term opportunities.',
    icon: ShieldCheck,
  },
  {
    badge: 'Our Multi-Sector Strategy',
    title: 'Diversified Real-World & Market Growth',
    description:
      'We balance high-yield commercial & residential real estate, liquid public stocks, and regenerative farming—governed with institutional transparency.',
    icon: TrendingUp,
  },
  {
    badge: 'Member-First Governance',
      title: 'Member Governance & Oversight',
    description:
      'Members can review allocations, distributions, liquidity terms, and governance information through the committee-led portal.',
    icon: Briefcase,
  },
];

const PARTNER_SLIDES = [
  {
    name: 'Taylor Community',
    sector: 'Real Estate Sector Partner',
    summary:
      'Premier residential and community-focused real estate development partner, delivering stable long-term property yields and thoughtfully managed living spaces.',
    focus: 'Residential & Community Real Estate',
    icon: Building2,
    url: null,
  },
  {
    name: 'Emergency Nutrition Network (ENN)',
    sector: 'Agricultural & Nutrition Sector Partner',
    summary:
      'International organization established in 1996 dedicated to reducing undernutrition globally by strengthening evidence-based nutrition policy, research, and resilient food systems.',
    focus: 'Global Food Systems & Nutrition Research',
    icon: Sprout,
    url: 'https://www.ennonline.net/',
  },
];

export default function LoginView({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [bgIndex, setBgIndex] = useState(0);
  const [omcifIndex, setOmcifIndex] = useState(0);
  const [partnerIndex, setPartnerIndex] = useState(0);

  useEffect(() => {
    const bgTimer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % BACKGROUND_SLIDES.length);
    }, 5500);
    const omcifTimer = setInterval(() => {
      setOmcifIndex((prev) => (prev + 1) % OMCIF_SLIDES.length);
    }, 6500);
    const partnerTimer = setInterval(() => {
      setPartnerIndex((prev) => (prev + 1) % PARTNER_SLIDES.length);
    }, 7000);

    return () => {
      clearInterval(bgTimer);
      clearInterval(omcifTimer);
      clearInterval(partnerTimer);
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }
      onLogin(data.token, data.member);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoUsername) {
    setUsername(demoUsername);
    setPassword(demoUsername === 'admin' ? 'admin' : 'omcif2026!');
    setError('');
  }

  const currentOmcif = OMCIF_SLIDES[omcifIndex];
  const OmcifIcon = currentOmcif.icon;
  const currentPartner = PARTNER_SLIDES[partnerIndex];
  const PartnerIcon = currentPartner.icon;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white text-slate-900 flex items-center justify-center p-4 sm:p-8">
      {/* Faded Background Slideshow on White */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {BACKGROUND_SLIDES.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.alt}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-in-out ${
              idx === bgIndex ? 'opacity-45 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-br from-white/65 via-white/55 to-emerald-50/60" />
      </div>

      {/* Main Content Grid */}
      <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: OMCIF Meaning & Partners Slideshows */}
        <div className="lg:col-span-7 space-y-6">
          {/* Brand Eyebrow & Active Background Sector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold tracking-widest uppercase shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              OMCIF • Omniflow Member Investment Fund
            </div>
            <span className="text-xs text-slate-500 font-medium bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-200/80">
              Sector Focus: <strong className="text-slate-700">{BACKGROUND_SLIDES[bgIndex].sector}</strong>
            </span>
          </div>

          {/* OMCIF Meaning Slideshow */}
          <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-4 shadow-lg shadow-slate-200/50">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                <OmcifIcon className="w-4 h-4" />
                {currentOmcif.badge}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setOmcifIndex((prev) => (prev - 1 + OMCIF_SLIDES.length) % OMCIF_SLIDES.length)
                  }
                  aria-label="Previous OMCIF slide"
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOmcifIndex((prev) => (prev + 1) % OMCIF_SLIDES.length)}
                  aria-label="Next OMCIF slide"
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {currentOmcif.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {currentOmcif.description}
            </p>

            {/* Slide Indicators */}
            <div className="flex items-center gap-2 pt-2">
              {OMCIF_SLIDES.map((slide, idx) => (
                <button
                  key={slide.badge}
                  type="button"
                  onClick={() => setOmcifIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === omcifIndex
                      ? 'w-8 bg-emerald-600'
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Strategic Partners Slideshow */}
          <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-2xl p-6 space-y-3 shadow-md shadow-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Partners
              </span>
              <div className="flex items-center gap-1.5">
                {PARTNER_SLIDES.map((partner, idx) => (
                  <button
                    key={partner.name}
                    type="button"
                    onClick={() => setPartnerIndex(idx)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
                      idx === partnerIndex
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {partner.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-4 pt-1">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 shrink-0">
                <PartnerIcon className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-900">{currentPartner.name}</h2>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/70">
                    {currentPartner.sector}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {currentPartner.summary}
                </p>
                {currentPartner.url && (
                  <a
                    href={currentPartner.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-0.5"
                  >
                    Visit {currentPartner.url.replace('https://', '').replace(/\/$/, '')}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Member Portal Sign-in Card (Center-Right) */}
        <div className="lg:col-span-5 w-full flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-slate-300/60 text-slate-900 space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-semibold tracking-widest uppercase text-emerald-700">
                Member Portal
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Sign in to your account
              </h2>
              <p className="text-sm text-slate-500">
                Access your multi-sector portfolio & governance
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
              >
                {loading ? 'Signing in...' : 'Sign in'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 border-t border-slate-100 text-center space-y-2">
              <p className="text-xs text-slate-400">Quick demo logins</p>
              <div className="flex flex-wrap justify-center gap-2">
                <a href="/thomas-demo.html" className="rounded-lg bg-emerald-900 px-3 py-2 text-xs font-semibold text-white">Thomas · Demo</a>
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => fillDemo(acc.username)}
                    className="px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-600 transition-colors"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
