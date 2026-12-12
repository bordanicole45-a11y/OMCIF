import React from 'react';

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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Portfolio Valuation</h3>
            <p className="text-xs text-slate-500">6-month net capital trajectory</p>
          </div>
          <span className="text-xs text-slate-500">Jul – Dec</span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id="omcifLightGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
            </linearGradient>
          </defs>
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
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-slate-900">Sector Allocation</h3>
        <p className="text-xs text-slate-500 mb-5">Capital distribution</p>

        <div className="space-y-4">
          {allocation.map((item) => (
            <div key={item.sector} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-700 font-medium">{item.sector}</span>
                <span className="text-slate-500">
                  ${item.value.toLocaleString()} ({item.percentage}%)
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600"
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
