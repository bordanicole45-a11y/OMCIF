import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';

export default function CheckoutView({ summary, onBack }) {
  return (
    <section className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-x-0.5 hover:bg-slate-50 hover:text-slate-950"
      >
        <ArrowLeft size={16} />
        Back to portfolio
      </button>

      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_20px_50px_rgba(10,36,51,0.08)]">
        <div className="bg-gradient-to-br from-emerald-950 to-slate-950 p-7 text-white sm:p-9">
          <div className="flex items-center gap-3 text-emerald-300">
            <ShieldCheck size={28} />
            <span className="text-xs font-bold uppercase tracking-[0.18em]">Safe Checkout</span>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Disbursement &amp; Settlement Instructions
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Available portfolio balance:{' '}
            <span className="font-bold tabular-nums text-white">
              ${summary.totalValue.toLocaleString()}
            </span>{' '}
            · 4% tax payable by Thomas:{' '}
            <span className="font-bold tabular-nums text-white">$104,922</span>
          </p>
        </div>

        <div className="space-y-6 p-7 sm:p-9">
          <div className="border-l-2 border-emerald-700 pl-5 py-1">
            <div className="flex items-start gap-3">
              <Lock size={18} className="mt-1 shrink-0 text-emerald-800" />
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-900">
                  Official Payment Instruction
                </h2>
                <p className="text-base font-medium leading-relaxed text-slate-900">
                  &ldquo;All disbursements will be mailed to Mr. Thomas Chase Deyarmond&rsquo;s
                  address on file. Any payments remitted by cash mail must clearly bear his full
                  name, &ldquo;Thomas Chase Deyarmond,&rdquo; and be sent to the designated mailing
                  address.&rdquo;
                </p>
                <p className="text-sm font-semibold text-emerald-900">
                  Applicable 4% tax payable by Thomas Chase Deyarmond: $104,922.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Contact Support to Proceed
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Please contact support at{' '}
              <a
                href="mailto:support@omcif.com"
                className="font-semibold text-emerald-800 underline hover:text-emerald-700"
              >
                support@omcif.com
              </a>{' '}
              to proceed with your disbursement and confirm the mailing address details.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 text-xs text-slate-500">
            <span>Protected settlement channel · OMCIF</span>
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Return to Portfolio
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
