import React from 'react';

const SECTOR_COLORS = {
  'Public Stocks': 'bg-emerald-500',
  Bonds: 'bg-sky-500',
  'Real Estate': 'bg-amber-500',
  Agriculture: 'bg-lime-500',
  Infrastructure: 'bg-indigo-500',
  'Private Opportunities': 'bg-purple-500',
};

export default function PortfolioCharts({ history = [], allocation = [] }) {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-white">6-Month Portfolio Valuation</h3>
            <p className="text-xs text-slate-400">Net member capital growth trajectory</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Jul – Dec
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id="omcifGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {areaPath && <path d={areaPath} fill="url(#omcifGrad)" />}
          {linePath && (
            <path d={linePath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {points.map((p) => (
            <g key={p.month}>
              <circle cx={p.x} cy={p.y} r="4" fill="#10b981" stroke="#0f172a" strokeWidth="2" />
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
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">Sector Allocation</h3>
          <p className="text-xs text-slate-400 mb-4">Multi-sector capital distribution</p>

          <div className="space-y-3">
            {allocation.map((item) => (
              <div key={item.sector} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">{item.sector}</span>
                  <span className="text-slate-400">
                    ${item.value.toLocaleString()} ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${SECTOR_COLORS[item.sector] || 'bg-emerald-500'}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
