import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock3, ShieldCheck } from 'lucide-react';

export default function ReviewPortal({token, member, onChange, logout, onExpired}) {
  const sample = 'OMCIF SAMPLE | FICTIONAL SAMPLE ID | ALEX EXAMPLE | SAMPLE-0001';
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(false);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState('');
  const [items, setItems] = useState(null);
  const [all, setAll] = useState(false);
  const directory = member.isAdmin && !token;
  const waiting = items?.filter(item => !directory || item.status === 'pending');
  const [notice, setNotice] = useState('');
  const admin = member.isAdmin;
  const pending = member.review === 'pending';
  const rejected = member.review === 'rejected';
  const headers = !token ? {} : {Authorization: 'Bearer ' + token};

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const res = await fetch(directory ? '/api/reviews?view=members' : admin ? '/api/reviews' : '/api/portfolio', {headers});
        if (res.status === 401 && onExpired) return onExpired();
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!active) return;
        if (admin) setItems(data);
        else if (data.member.review !== member.review || data.member.verificationOnly !== member.verificationOnly) onChange(data.member);
        setError('');
      } catch {
        if (active) setError('Status unavailable. Check your connection or sign in again.');
      }
    }
    if (admin || pending) refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, import.meta.env.DEV ? 2500 : 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token, member.review, admin]);

  async function submit(id, status, request) {
    if (!admin && !selected) {
      setMissing(true);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/reviews', {
        method:'POST', headers:{...headers,'Content-Type':'application/json'},
        body:JSON.stringify({id,status,request,...(!admin ? {sample} : {})})
      });
      if (response.status === 401 && onExpired) return onExpired();
      if(response.status===503) return setError('Review requests are paused until the administrator finishes setup.');
      if (!response.ok) throw Error();
      if (admin) {
        setNotice('Verification ' + status + ' for ' + items.find(item => item.id === id)?.fullName + '.');
        setItems(list => directory ? list.map(item => item.id === id ? {...item,status} : item) : list.filter(item => item.id !== id));
      }
      else {

        setSelected(false);
        onChange({...member,review:'pending'});
      }
      setError('');
    } catch { setError('Could not save this decision. Refresh to check the current status.'); }
    finally { setBusy(false); }
  }

  const alert = error && <p role="alert" className="my-3 text-sm text-rose-800">{error}</p>;
  const primary = 'rounded-xl bg-emerald-900 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50';
  if (admin) return (
    <section className="glass-surface-strong rounded-2xl p-6">
      <div className="flex flex-wrap gap-2">
        <button aria-pressed={!all} className={!all ? primary : 'rounded-xl border px-4 py-3'} onClick={()=>setAll(false)}>Pending requests · {waiting?.length ?? '…'}</button>
        {directory && <button aria-pressed={all} className={all ? primary : 'rounded-xl border px-4 py-3'} onClick={()=>setAll(true)}>All members · {items?.length ?? '…'}</button>}
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 text-emerald-950">{notice}</p>}
      {alert}
      <p className="my-3 text-sm text-slate-600">Review fictional sample IDs for read-only portfolio access.</p>
      {!all && waiting?.length === 0 && <p>No requests pending.</p>}
      {(all ? items : waiting)?.map(({id,fullName,request,sample,status}) => (
        <div key={id} className="flex flex-wrap items-center gap-3 border-t py-3">
          <div className="mr-auto min-w-0">
            <strong>{fullName}</strong>
            {sample && <details className="mt-2"><summary className="cursor-pointer font-medium text-emerald-700">View sample document</summary>
              <div className="my-3 rounded-xl border bg-emerald-50 p-4 text-sm text-emerald-900">{sample}</div>
            </details>}
          </div>
          {directory && status !== 'pending' ? <span className="text-sm font-semibold capitalize">{status === 'required' ? 'No request' : status}</span> : <>
          <button disabled={busy} className="rounded-xl border px-4 py-3 text-sm font-bold text-rose-800" onClick={() => submit(id,'rejected',request)}>Reject</button>
          <button disabled={busy} className={primary} onClick={() => submit(id,'approved',request)}>Approve</button>
          </>}
        </div>
      ))}
    </section>
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 text-slate-950">
      <header className="mb-6 flex items-center justify-between">
        <strong className="tracking-widest">OMCIF</strong>
        <button onClick={logout} className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold">Sign out</button>
      </header>
      <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-[38%_62%]">
        <aside className="bg-gradient-to-br from-emerald-950 to-slate-950 p-7 text-white md:p-10">
          <ShieldCheck size={36} className="mb-6 text-emerald-300"/>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">Verification</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Portfolio access</h1>
          <p className="mt-4 text-sm leading-6 text-slate-200">Submit the fictional ID supplied here. An administrator will review your request for read-only access to the demo portfolio.</p>
          <ol className="mt-8 space-y-4 border-t border-white/20 pt-6 text-sm font-semibold">
            {['Sample ID','Admin review','Portfolio'].map((label,i) => (
              <li key={label} aria-current={i === Number(pending) ? 'step' : undefined} className="flex items-center gap-3 text-slate-300 aria-[current=step]:text-emerald-200">
                <span className="rounded-full border border-current px-2 py-1 text-xs">0{i+1}</span>{label}
              </li>
            ))}
          </ol>
        </aside>
        <section className="flex min-w-0 flex-col justify-center p-3 sm:p-7">
          {alert}
          {pending ? (
            <div role="status" className="p-6">
              <Clock3 size={42} className="text-emerald-800"/>
              <h2 className="mt-6 text-3xl font-bold tracking-tight">Awaiting admin review</h2>
              <p className="mt-4 leading-7 text-slate-600">Your request is in the queue. This page updates automatically. You can also sign out and return later.</p>
            </div>
          ) : (
            <div className="space-y-5 p-4 sm:p-6">
              {rejected && <p role="status" className="rounded-xl bg-amber-50 p-4">Request declined. You can submit the sample again.</p>}
              <h2 className="text-2xl font-bold">Select the sample ID</h2>
              <label className="block cursor-pointer rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
                <span className="block text-xs font-bold uppercase tracking-widest">OMCIF · Fictional ID</span>
                <span className="mt-4 block text-xl font-semibold">Alex Example</span>
                <span className="block font-mono text-sm">SAMPLE-0001</span>
                <span className="mt-4 flex items-center gap-3 border-t border-emerald-200 pt-3 font-semibold">
                  <input type="checkbox" className="h-5 w-5 accent-emerald-900" checked={selected} disabled={busy}
                    aria-invalid={missing} aria-describedby={missing ? 'sample-error' : undefined}
                    onChange={event => { setSelected(event.target.checked); setMissing(false); }} />
                  Use this sample ID
                </span>
              </label>
              {missing && <p id="sample-error" role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">No ID selected. Select the sample ID above before submitting for review.</p>}
              <button disabled={busy} onClick={() => submit(member.id,'pending')} className={primary + ' flex w-full items-center justify-center gap-3'}>
                {busy ? 'Submitting…' : 'Submit sample for review'} <ArrowRight size={18}/>
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
