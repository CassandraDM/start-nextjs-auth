"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sliding, setSliding] = useState(false);
  const [direction, setDirection] = useState<"left" | "right">("left");

  function switchMode(to: "signin" | "signup") {
    if (to === mode || sliding) return;
    setError("");
    setDirection(to === "signup" ? "left" : "right");
    setSliding(true);
    setTimeout(() => {
      setMode(to);
      setSliding(false);
    }, 250);
  }

  async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);

    if (result?.error) {
      setError("Email ou mot de passe incorrect.");
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  async function handleSignUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Une erreur est survenue.");
      setLoading(false);
      return;
    }

    await signIn("credentials", { email, password, callbackUrl: "/dashboard" });
  }

  const inputClass =
    "w-full rounded-xl border border-indigo-200/80 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-violet-800/40 dark:bg-slate-900/50 dark:text-violet-50 dark:placeholder:text-slate-500 dark:focus:border-violet-400 dark:focus:ring-violet-400/20";

  const slideStyle: React.CSSProperties = {
    transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    transform: sliding
      ? direction === "left" ? "translateX(-30px)" : "translateX(30px)"
      : "translateX(0)",
    opacity: sliding ? 0 : 1,
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-indigo-50 via-violet-50/40 to-purple-50/30 px-4 dark:from-[#0d0b1a] dark:via-indigo-950/30 dark:to-violet-950/20">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h2 className="mb-2 text-3xl font-extrabold tracking-tight">
            <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Stream</span>
            <span className="text-slate-800 dark:text-white">Flow</span>
          </h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-indigo-200/50 bg-white/70 p-8 shadow-xl shadow-indigo-300/20 backdrop-blur-sm dark:border-violet-800/30 dark:bg-slate-900/50 dark:shadow-violet-900/20">
          {/* Toggle tabs avec slider */}
          <div className="relative mb-6 flex rounded-xl bg-indigo-200/70 p-1 dark:bg-violet-900/40">
            <div
              style={{
                position: "absolute",
                top: 4,
                left: 4,
                height: "calc(100% - 8px)",
                width: "calc(50% - 4px)",
                borderRadius: 8,
                background: "white",
                boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.2)",
                transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                transform: mode === "signin" ? "translateX(0)" : "translateX(calc(100% + 8px))",
              }}
            />
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`relative z-10 flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors duration-300 ${
                mode === "signin"
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-slate-700 dark:text-violet-300/60 dark:hover:text-violet-200"
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`relative z-10 flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors duration-300 ${
                mode === "signup"
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-slate-700 dark:text-violet-300/60 dark:hover:text-violet-200"
              }`}
            >
              Inscription
            </button>
          </div>

          {/* Contenu animé */}
          <div style={slideStyle}>
            <p className="mb-6 text-center text-sm text-slate-500 dark:text-violet-300/60">
              {mode === "signin"
                ? "Connectez-vous a votre compte"
                : "Rejoignez StreamFlow en quelques secondes"}
            </p>

            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            {mode === "signin" ? (
              <form onSubmit={handleSignIn} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-violet-200">Email</label>
                  <input id="email" name="email" type="email" required placeholder="vous@exemple.com" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-violet-200">Mot de passe</label>
                  <input id="password" name="password" type="password" required placeholder="Votre mot de passe" className={inputClass} />
                </div>
                <button type="submit" disabled={loading} className="mt-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-violet-500/25 disabled:opacity-50 disabled:shadow-none">
                  {loading ? "Connexion..." : "Se connecter"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-violet-200">Nom</label>
                  <input id="name" name="name" type="text" required placeholder="Jean Dupont" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="email-signup" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-violet-200">Email</label>
                  <input id="email-signup" name="email" type="email" required placeholder="vous@exemple.com" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="password-signup" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-violet-200">Mot de passe</label>
                  <input id="password-signup" name="password" type="password" required minLength={6} placeholder="Minimum 6 caracteres" className={inputClass} />
                </div>
                <button type="submit" disabled={loading} className="mt-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-violet-500/25 disabled:opacity-50 disabled:shadow-none">
                  {loading ? "Creation..." : "Creer un compte"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
