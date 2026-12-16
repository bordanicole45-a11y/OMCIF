import AnnualValuation from './AnnualValuation.jsx';
import React from 'react';

export default function PortfolioCharts({ history = [], allocation = [], annualBalance }) {
  const values = history.map((h) => h.value);
  const minVal = values.length ? Math.min(...values) * 0.96 : 0;
  const maxVal = values.length ? Math.max(...values) * 1.02 : 100;
  const range = maxVal - minVal || 1;

  const width = 520;
  const height = 160;
  const padX = 24;
  const padY = 16;

  const points = history.map((pt, idx) => {
    const x =
      history.length > 1
        ? padX + (idx / (history.length - 1)) * (width - padX * 2)
        : width / 2;
    const y = height - padY - ((pt.value - minVal) / range) * (height - padY * 2);
    return { x, y, ...pt };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
    : '';
  const periodGrowth = history.length > 1 ? history[history.length - 1].value - history[0].value : 0;
  const periodGrowthPct = history.length > 1 ? ((periodGrowth / history[0].value) * 100).toFixed(1) : '0.0';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {annualBalance != null ? <AnnualValuation balance={annualBalance}/> : <div className="lg:col-span-2 glass-surface rounded-2xl p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">Performance</p>
            <h3 className="text-lg font-semibold tracking-tight text-slate-950 mt-1">Portfolio valuation</h3>
            <p className="text-xs text-slate-500 mt-1">6-month net capital trajectory</p>
          </div>
          <div className="text-right"><span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">+{periodGrowthPct}%</span><p className="text-[10px] text-slate-400 mt-1">Jul – Dec</p></div>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
          <defs>
            <linearGradient id="omcifLightGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((ratio) => <line key={ratio} x1={padX} x2={width - padX} y1={height * ratio} y2={height * ratio} stroke="#cbd5e1" strokeOpacity="0.45" strokeDasharray="3 5" />)}
          {areaPath && <path d={areaPath} fill="url(#omcifLightGrad)" />}
          {linePath && (
            <path d={linePath} fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
          )}
          {points.map((p) => (
            <g key={p.month}>
              <circle cx={p.x} cy={p.y} r="3.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />
              <text
                x={p.x}
                y={height - 2}
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                {p.month}
              </text>
            </g>
          ))}
        </svg>
      </div>}

      <div className="glass-surface rounded-2xl p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">Diversification</p>
        <h3 className="text-lg font-semibold tracking-tight text-slate-950 mt-1">Sector allocation</h3>
        <p className="text-xs text-slate-500 mb-6 mt-1">Where your capital is working</p>

        <div className="space-y-4">
          {allocation.map((item) => (
            <div key={item.sector} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-700 font-medium">{item.sector}</span>
                <span className="text-slate-500">
                  ${item.value.toLocaleString()} ({item.percentage}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
