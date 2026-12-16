import React, { useState } from 'react';

// Fictional December balances in thousands, through 2025. Never used for accounting.
const illustrative = [180,245,315,420,520,640,790,960,1150,900,1090,1370,1650,1050,1300,1560,1870,2130,2390];
const variable = [310,244,385,478,436,641,862,824,1150,900,1280,1195,1650,1050,1620,1430,1870,2290,2220];
const money = value => value.toLocaleString('en-US', {style:'currency', currency:'USD',maximumFractionDigits:0});

export default function AnnualValuation({balance}) {
  const [index, select] = useState(19);
  const viewport = React.useRef(null);
  React.useLayoutEffect(() => {
    const scroll = viewport.current;
    const point = scroll.querySelector('[aria-pressed="true"]');
    const left = point.getBoundingClientRect().left - scroll.getBoundingClientRect().left;
    if (left < 12 || left + point.offsetWidth > scroll.clientWidth - 12) {
      scroll.scrollLeft += left - scroll.clientWidth / 2;
    }
  }, [index]);
  const [varied, setVaried] = useState(true);
  const values = [...(varied ? variable : illustrative).map(value => value * 1000), balance];
  const ceiling = Math.ceil(Math.max(...values) / 1000000) * 1000000;
  const x = i => i * 100 / (values.length - 1);
  const y = value => 100 - value * 100 / ceiling;
  const line = values.map((value,i) => x(i) + ',' + y(value)).join(' ');
  const year = 2007 + index;
  const delta = values[index] - values[index-1];
  return (
    <section className="lg:col-span-2 glass-surface rounded-2xl p-4 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Illustrative history · 2007–2026</p>
      <h3 className="mt-1 text-xl font-bold tracking-tight">Annual portfolio valuation</h3>
      <p className="mt-1 text-sm text-slate-500">Illustrative December balances in USD. Historical values and events are fictional.</p>
      <div className="mt-3 flex gap-2" role="group" aria-label="Fictional scenarios">
        {[true,false].map(mode => <button key={String(mode)} aria-pressed={varied===mode} onClick={()=>setVaried(mode)}
          className="rounded-full border px-4 py-2 text-sm font-semibold aria-pressed:bg-emerald-900 aria-pressed:text-white">
          {mode ? 'Variable' : 'Original'}
        </button>)}
      </div>
      <div className="my-5 grid gap-1 sm:grid-cols-2 sm:items-end tabular-nums" aria-live="polite">
        <div><p className="text-sm text-slate-500">December {year}</p>
          <strong className="text-3xl tracking-tight">{money(values[index])}</strong></div>
        {index === 0 ? <span className="text-sm text-slate-500">Opening year</span> : <span className={'text-sm font-semibold ' + (delta < 0 ? 'text-rose-700' : 'text-emerald-700')}>
          {delta > 0 ? '+' : ''}{money(delta)} vs. {year-1}
        </span>}
      </div>
      <div className="overflow-x-auto" ref={viewport}>
        <div className="min-w-[580px] pt-5 pb-14 px-1">
      <div className="relative ml-10 mr-4 h-48 sm:h-56">
        {Array.from({length:ceiling/1000000+1},(_,i) =>
          <div key={i} className="absolute w-full border-t border-dashed" style={{top:y(i*1000000)+'%'}}>
            <span className="absolute right-full mr-2 -translate-y-1/2 text-xs text-slate-500">{i ? '$'+i+'M' : '$0'}</span>
          </div>)}
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-emerald-700" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs><linearGradient id="annualFill" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".24"/><stop offset="1" stopColor="currentColor" stopOpacity=".02"/></linearGradient></defs>
          <polygon points={'0,100 '+line+' 100,100'} fill="url(#annualFill)" />
          <polyline points={line} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth="3" strokeLinejoin="round"/>
        </svg>
        {values.map((value,i) => (
          <button key={i} type="button" aria-label={'December '+(2007+i)+', '+money(value)} aria-pressed={index===i}
            onClick={()=>select(i)} onFocus={()=>select(i)}
            className="absolute top-0 h-full -translate-x-1/2" style={{left:x(i)+'%',width:'5.25%'}}>
            <span className={'absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full '+(index===i?'bg-emerald-600':'bg-emerald-500')+' '+(index===i?'h-3 w-3 ring-4 ring-emerald-400/40':'h-1.5 w-1.5')} style={{top:y(value)+'%'}}/>
            <span className="absolute left-1/2 top-full mt-3 -translate-x-1/2 text-xs font-semibold tabular-nums" style={{writingMode:'vertical-rl',transform:'translateX(-50%) rotate(180deg)'}}>{2007+i}</span>
          </button>
        ))}
      </div>
        </div>
      </div>
      <label className="block text-sm font-semibold">Explore by year
        <input type="range" min="2007" max="2026" value={year} onChange={event=>select(Number(event.target.value)-2007)} className="block h-9 w-full accent-emerald-600"/>
      </label>
      <details className="mt-3 border-t pt-4 text-sm">
        <summary className="cursor-pointer font-bold">How to read the chart</summary>
        <div className="mt-4 space-y-3 leading-6">
          <p>Each point represents the balance at the end of December. Select a year to compare it with the previous year.</p>
          <p><strong>2016 · Temporary decline.</strong> In this illustration, the balance falls from $1.15 million to $900,000 and exceeds its earlier peak in {varied ? 2017 : 2018}.</p>
          <p><strong>2020 · Withdrawal and benefit payments.</strong> The fictional scenario includes a large withdrawal to pay benefits. Money leaving a portfolio reduces its balance even if investments gain value.</p>
          <p><strong>2021–2026 · Recovery.</strong> {varied ? 'The balance recovers overall despite declines in 2022 and 2025.' : 'The illustrated balance rises each year.'} The chart combines Taylor Homes real estate, agriculture and capital reserves. It does not show how much each holding earned.</p>
        </div>
      </details>
    </section>
  );
}
