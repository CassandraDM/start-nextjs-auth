"use client";

import { useState } from "react";

type Plans = {
  premium: { monthly: string; yearly: string };
  max: { monthly: string; yearly: string };
};

export function SubscriptionButton({
  isSubscribed,
  currentPlan,
  currentBilling,
  plans,
}: {
  isSubscribed: boolean;
  currentPlan: "premium" | "max" | null;
  currentBilling: "mensuel" | "annuel" | null;
  plans: Plans;
}) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (plan: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  };

  const handlePortal = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (plan: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.success) {
        window.location.reload();
      }
    } finally {
      setLoading(false);
    }
  };

  const CheckIcon = ({ className = "text-violet-500" }: { className?: string }) => (
    <svg className={`h-4 w-4 ${className}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );

  // Subscribed on Premium
  if (isSubscribed && currentPlan === "premium") {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-indigo-50 p-4 dark:bg-indigo-950/25">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-900/40">
            <svg className="h-5 w-5 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">Premium ({currentBilling})</p>
            <p className="text-xs text-indigo-500 dark:text-indigo-400/70">Votre plan actuel</p>
          </div>
        </div>

        <div className="rounded-xl border-2 border-violet-300/80 bg-linear-to-br from-indigo-50/80 to-violet-50/80 p-5 dark:border-violet-700/50 dark:from-indigo-950/20 dark:to-violet-950/20">
          <div className="mb-1 flex items-center gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">Passer au Max</h3>
            <span className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">Populaire</span>
          </div>
          <ul className="mb-4 space-y-2 text-sm text-slate-600 dark:text-violet-200/80">
            <li className="flex items-center gap-2"><CheckIcon /> Stockage illimite</li>
            <li className="flex items-center gap-2"><CheckIcon /> Support prioritaire 24/7</li>
            <li className="flex items-center gap-2"><CheckIcon /> Acces API avance</li>
          </ul>
          <div className="flex gap-3">
            <button
              onClick={() => handleUpgrade("max-monthly")}
              disabled={loading}
              className="flex-1 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? "..." : `${plans.max.monthly} / mois`}
            </button>
            <button
              onClick={() => handleUpgrade("max-yearly")}
              disabled={loading}
              className="flex-1 rounded-xl border-2 border-violet-300/80 px-4 py-2.5 text-sm font-semibold text-violet-700 transition-all hover:bg-violet-50 disabled:opacity-50 dark:border-violet-600/50 dark:text-violet-300 dark:hover:bg-violet-950/30"
            >
              {loading ? "..." : `${plans.max.yearly} / an`}
            </button>
          </div>
        </div>

        <button
          onClick={handlePortal}
          disabled={loading}
          className="w-full rounded-xl border border-indigo-200/80 px-4 py-2.5 text-sm font-medium text-slate-500 transition-all hover:bg-indigo-50/50 disabled:opacity-50 dark:border-violet-800/30 dark:text-violet-400 dark:hover:bg-violet-900/20"
        >
          {loading ? "Redirection..." : "Gerer mon abonnement"}
        </button>
      </div>
    );
  }

  // Subscribed on Max
  if (isSubscribed) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-violet-50 p-4 dark:bg-violet-950/25">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/40">
            <svg className="h-5 w-5 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-violet-900 dark:text-violet-100">Max ({currentBilling})</p>
            <p className="text-xs text-violet-500 dark:text-violet-400/70">Vous avez le meilleur plan</p>
          </div>
        </div>
        <button
          onClick={handlePortal}
          disabled={loading}
          className="w-full rounded-xl border border-indigo-200/80 px-4 py-2.5 text-sm font-medium text-slate-500 transition-all hover:bg-indigo-50/50 disabled:opacity-50 dark:border-violet-800/30 dark:text-violet-400 dark:hover:bg-violet-900/20"
        >
          {loading ? "Redirection..." : "Gerer mon abonnement"}
        </button>
      </div>
    );
  }

  // Not subscribed
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Premium */}
      <div className="flex flex-col rounded-xl border border-indigo-200/60 bg-white/50 p-5 transition-all hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-200/20 dark:border-violet-800/30 dark:bg-slate-900/30 dark:hover:border-violet-700/50">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Premium</h3>
        <p className="mb-4 text-sm text-slate-400 dark:text-violet-300/50">Pour les utilisateurs exigeants</p>
        <ul className="mb-5 flex-1 space-y-2 text-sm text-slate-600 dark:text-violet-200/70">
          <li className="flex items-center gap-2"><CheckIcon className="text-indigo-400" /> 10 Go de stockage</li>
          <li className="flex items-center gap-2"><CheckIcon className="text-indigo-400" /> Support par email</li>
          <li className="flex items-center gap-2"><CheckIcon className="text-indigo-400" /> Acces API standard</li>
        </ul>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => handleSubscribe("premium-monthly")}
            disabled={loading}
            className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-slate-700 disabled:opacity-50 dark:bg-violet-100 dark:text-violet-900 dark:hover:bg-violet-200"
          >
            {loading ? "..." : `${plans.premium.monthly} / mois`}
          </button>
          <button
            onClick={() => handleSubscribe("premium-yearly")}
            disabled={loading}
            className="rounded-xl border border-indigo-200/80 px-4 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-indigo-50/50 disabled:opacity-50 dark:border-violet-800/30 dark:text-violet-300 dark:hover:bg-violet-900/20"
          >
            {loading ? "..." : `${plans.premium.yearly} / an`}
          </button>
        </div>
      </div>

      {/* Max */}
      <div className="relative flex flex-col overflow-hidden rounded-xl border-2 border-violet-300/80 bg-linear-to-br from-indigo-50/60 to-violet-50/60 p-5 shadow-md shadow-indigo-200/20 transition-all hover:shadow-lg dark:border-violet-700/50 dark:from-indigo-950/20 dark:to-violet-950/20 dark:shadow-violet-900/10">
        <div className="absolute right-0 top-0 rounded-bl-lg bg-linear-to-r from-indigo-600 to-violet-600 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
          Populaire
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Max</h3>
        <p className="mb-4 text-sm text-slate-400 dark:text-violet-300/50">Acces illimite a tout</p>
        <ul className="mb-5 flex-1 space-y-2 text-sm text-slate-600 dark:text-violet-200/70">
          <li className="flex items-center gap-2"><CheckIcon /> Stockage illimite</li>
          <li className="flex items-center gap-2"><CheckIcon /> Support prioritaire 24/7</li>
          <li className="flex items-center gap-2"><CheckIcon /> Acces API avance</li>
        </ul>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => handleSubscribe("max-monthly")}
            disabled={loading}
            className="rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:opacity-50 disabled:shadow-none"
          >
            {loading ? "..." : `${plans.max.monthly} / mois`}
          </button>
          <button
            onClick={() => handleSubscribe("max-yearly")}
            disabled={loading}
            className="rounded-xl border-2 border-violet-300/80 px-4 py-2.5 text-sm font-medium text-violet-700 transition-all hover:bg-violet-50/50 disabled:opacity-50 dark:border-violet-600/50 dark:text-violet-300 dark:hover:bg-violet-950/30"
          >
            {loading ? "..." : `${plans.max.yearly} / an`}
          </button>
        </div>
      </div>
    </div>
  );
}
