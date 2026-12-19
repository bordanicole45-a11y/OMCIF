import React, { useEffect, useState } from 'react'
import ReviewPortal from './ReviewPortal.jsx'

export default function AdminPortal(){
  const [mode,setMode]=useState('login')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function request(action, data={}){
    setBusy(true)
    setError('')
    try {
      const response=await fetch('/api/reviews',action ? {
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data,action})
      }:{cache:'no-store'})
      if(response.status===503) setMode('locked')
      else if(response.status===401){
        setMode('login')
        if(action==='login')setError('Administrator sign-in failed.')
      }else if(!response.ok)throw Error()
      else setMode(action==='logout'?'login':'queue')
    }catch{setError('Could not reach the review service. Refresh to retry.')}
    finally{setBusy(false)}
  }
  useEffect(()=>{
    const reset = event => { if (event.persisted) window.location.reload() }
    window.addEventListener('pageshow',reset)
    return () => window.removeEventListener('pageshow',reset)
  },[])
  return <main className="mx-auto max-w-4xl px-4 py-8 sm:py-14">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <a href="/"><img className="w-40" src="/omniflow-emerald.png" alt="Omniflow member portal"/></a>
      {mode==='queue'?<button className="rounded-xl border bg-white px-4 py-3" onClick={()=>request('logout')}>Sign out</button>:<a href="/">Member portal</a>}
    </header>
    <div className="mb-5 rounded-3xl bg-gradient-to-br from-emerald-950 to-slate-950 p-7 text-white sm:p-10">
      <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">Administration · Portfolio preview</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Access requests</h1>
    </div>
    {error && <p role="alert" className="mb-4 text-rose-800">{error}</p>}
    {mode==='queue'?<ReviewPortal member={{isAdmin:true}} onExpired={()=>setMode('login')}/>:
      <section className="glass-surface-strong rounded-3xl p-7">
        <h2 className="text-xl font-bold">Administrator sign-in</h2>
        {mode==='loading' && <p>Checking access…</p>}
        {mode==='locked' && <p className="mt-3">Administrator setup is pending. The queue is locked until a private account is configured.</p>}
        {mode==='login' && <form autoComplete="off" className="mt-5 space-y-5" onSubmit={e=>{e.preventDefault();request('login',Object.fromEntries(new FormData(e.currentTarget)))}}>
          <label className="block">Admin username<input autoComplete="off" className="mt-2 block w-full rounded-xl border p-3" name="username" required/></label>
          <label className="block">Password<input autoComplete="off" className="mt-2 block w-full rounded-xl border p-3" name="password" type="password" required/></label>
          <button disabled={busy} className="rounded-xl bg-emerald-900 px-6 py-3 font-bold text-white">Open review queue</button>
        </form>}
      </section>}
  </main>
}
