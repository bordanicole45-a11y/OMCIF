import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock3, FileText, ShieldCheck, Upload } from 'lucide-react';

export default function ReviewPortal({token, member, onChange, logout, onExpired}) {
  const [doc, setDoc] = useState(null);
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
    async function refresh() {
      try {
        const res = await fetch(admin ? '/api/reviews' : '/api/portfolio', {headers});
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

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return setDoc(null);
    if (file.size > 5 * 1024 * 1024) {
      setDoc(null);
      return setError('File is too large. Please upload a document under 5 MB.');
    }
    const reader = new FileReader();
    reader.onload = () => {
      setError('');
      setDoc({ name: file.name, type: file.type || 'application/octet-stream', dataUrl: reader.result });
    };
    reader.onerror = () => setError('Could not read the selected file.');
    reader.readAsDataURL(file);
  }

  async function submit(id, status, request) {
    if (!admin && !doc) return setError('Please select a valid document to upload.');
    setBusy(true);
    try {
      const response = await fetch('/api/reviews', {
        method:'POST', headers:{...headers,'Content-Type':'application/json'},
        body:JSON.stringify({id,status,request,...(!admin ? {document: doc} : {})})
      });
      if (response.status === 401 && onExpired) return onExpired();
      if(response.status===503) return setError('Review requests are paused until the administrator finishes setup.');
      if (!response.ok) throw Error();
      if (admin) {
        setNotice('Verification ' + status + ' for ' + items.find(item => item.id === id)?.fullName + '.');
        setItems(list => list.filter(item => item.id !== id));
      }
      else {
        setDoc(null);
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
      <p className="my-3 text-sm text-slate-600">Review uploaded verification documents to approve or reject portfolio access.</p>
      {items?.length === 0 && <p>No requests pending.</p>}
      {items?.map(({id,fullName,request,document: doc,sample}) => (
        <div key={request} className="flex flex-wrap items-center gap-3 border-t py-3">
          <div className="mr-auto min-w-0">
            <strong>{fullName}</strong>
            {doc && <details className="mt-2"><summary className="cursor-pointer font-medium text-emerald-700">View uploaded document ({doc.name})</summary>
              <div className="my-3 rounded-xl border bg-slate-50 p-4 text-sm text-slate-800">
                {doc.type?.startsWith('image/') ? (
                  <img src={doc.dataUrl} alt={doc.name} className="max-h-72 rounded-lg border object-contain" />
                ) : (
                  <a href={doc.dataUrl} download={doc.name} className="font-semibold text-emerald-800 underline">Download {doc.name}</a>
                )}
              </div>
            </details>}
            {!doc && sample && <details className="mt-2"><summary className="cursor-pointer font-medium text-emerald-700">View sample document</summary>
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
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">Verification</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Welcome, {member.fullName}</h1>
          <p className="mt-4 text-sm leading-6 text-slate-200">Upload a valid document to verify your account and unlock full portfolio access.</p>
          <ol className="mt-8 space-y-4 border-t border-white/20 pt-6 text-sm font-semibold">
            {['Upload document','Admin review','Portfolio'].map((label,i) => (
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
              {rejected && <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">Verification declined. Please upload a valid document to request another review.</p>}
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Document verification</h2>
                <p className="mt-1 text-sm text-slate-600">Upload a valid ID or verification document (PNG, JPG, or PDF, max 5 MB).</p>
              </div>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-emerald-600 hover:bg-emerald-50/40">
                <Upload size={32} className="mb-3 text-emerald-800" />
                <span className="text-sm font-semibold text-slate-800">{doc ? doc.name : 'Click to select a document'}</span>
                <span className="mt-1 text-xs text-slate-500">PNG, JPG, or PDF up to 5 MB</span>
                <input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="sr-only" />
              </label>
              {doc && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950">
                    <FileText size={18} className="text-emerald-700" />
                    <span className="truncate">{doc.name}</span>
                  </div>
                  {doc.type?.startsWith('image/') && (
                    <img src={doc.dataUrl} alt={doc.name} className="mt-3 max-h-48 rounded-lg border object-contain" />
                  )}
                </div>
              )}
              <button disabled={busy || !doc} onClick={() => submit(member.id,'pending')} className={primary + ' flex w-full items-center justify-center gap-3'}>
                Submit for verification <ArrowRight size={18}/>
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
