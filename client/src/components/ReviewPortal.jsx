import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Clock3, ShieldCheck } from 'lucide-react';

export default function ReviewPortal({token, member, onChange, logout, onExpired}) {
  const frame = useRef(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [items, setItems] = useState(null);
  const [notice, setNotice] = useState('');
  const admin = member.isAdmin;
  const pending = member.review === 'pending';
  const rejected = member.review === 'rejected';
  const headers = !token ? {} : {Authorization: 'Bearer ' + token};

  useEffect(() => {
    let active = true;
    function receive(event) {
      if (event.origin !== location.origin || !frame.current || event.source !== frame.current.contentWindow) return;
      if (['sample-complete','sample-reset'].includes(event.data)) setReady(event.data === 'sample-complete');
    }
    async function refresh() {
      try {
        const res = await fetch(admin ? '/api/reviews' : '/api/portfolio', {headers});
        if (res.status === 401 && onExpired) return onExpired();
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!active) return;
        if (admin) setItems(data);
        else if (data.member.review !== member.review) onChange(data.member);
        setError('');
      } catch {
        if (active) setError('Status unavailable. Check your connection or sign in again.');
      }
    }
    window.addEventListener('message', receive);
    if (admin || pending) refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, import.meta.env.DEV ? 2500 : 15000);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('message', receive);
    };
  }, [token, member.review, admin]);

  async function submit(id, status, request) {
    setBusy(true);
    try {
      const response = await fetch('/api/reviews', {
        method:'POST', headers:{...headers,'Content-Type':'application/json'},
        body:JSON.stringify({id,status,request,...(!admin && ready ? {sample:'OMCIF SAMPLE | FICTIONAL SAMPLE ID | ALEX EXAMPLE | SAMPLE-0001'} : {})})
      });
      if (response.status === 401 && onExpired) return onExpired();
      if(response.status===503) return setError('Review requests are paused until the administrator finishes setup.');
      if (!response.ok) throw Error();
      if (admin) {
        setNotice('Sample access ' + status + ' for ' + items.find(item => item.id === id)?.fullName + '.');
        setItems(list => list.filter(item => item.id !== id));
      }
      else {
        setReady(false);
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
      <h2 className="text-xl font-bold">Pending requests · {items ? items.length : 'Loading…'}</h2>
      {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 text-emerald-950">{notice}</p>}
      {alert}
      <p className="my-3 text-sm text-slate-600">Decisions control sample portfolio access only. Only the built-in fictional ID is supported. No personal documents are collected.</p>
      {items?.length === 0 && <p>No requests pending.</p>}
      {items?.map(({id,fullName,request,sample}) => (
        <div key={request} className="flex flex-wrap items-center gap-3 border-t py-3">
          <div className="mr-auto min-w-0">
            <strong>{fullName}</strong>
            {sample && <details className="mt-2"><summary className="cursor-pointer font-medium text-emerald-700">View fictional document</summary>
              <div className="my-3 rounded-xl border bg-emerald-50 p-4 text-sm text-emerald-900">{sample}</div>
            </details>}
          </div>
          <button disabled={busy} className="rounded-xl border px-4 py-3 text-sm font-bold text-rose-800" onClick={() => submit(id,'rejected',request)}>Reject</button>
          <button disabled={busy} className={primary} onClick={() => submit(id,'approved',request)}>Approve</button>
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
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">Sample ID review</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Welcome, {member.fullName}</h1>
          <p className="mt-4 text-sm leading-6 text-slate-200">Select one sample ID, then request access to your sample portfolio.</p>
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
            <>
              {rejected && <p className="rounded-xl bg-amber-50 p-4 text-amber-950">Request declined. Select the sample ID again to request another review.</p>}
              <iframe ref={frame} title="Sample ID selection" src="/verify/index.html" allow="camera 'none'; microphone 'none'" className="h-[390px] w-full" />
              {ready && <button disabled={busy} onClick={() => submit(member.id,'pending')} className={primary + ' flex items-center justify-center gap-3'}>Request admin review <ArrowRight size={18}/></button>}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
