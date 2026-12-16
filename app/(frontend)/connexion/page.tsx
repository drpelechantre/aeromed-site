
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isLoading) return;

    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        credentials: "same-origin",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.user) {
        throw new Error(
          "Connexion impossible. Vérifiez vos identifiants."
        );
      }

      router.replace("/espace-pro");
      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue."
      );
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#719F8B] focus:ring-4 focus:ring-[#719F8B]/10 disabled:opacity-50";

  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-gradient-to-br from-[#F1F7F3] via-[#F8FAF9] to-[#EEF4FA] px-4 py-16 sm:py-24">

      {/* Décoration de fond */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#88B69A]/15 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#6A95BC]/15 blur-3xl"
      />

      <div className="relative w-full max-w-md">

        {/* Carte principale */}

        <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-xl shadow-slate-900/5">

          <div className="h-1.5 bg-gradient-to-r from-[#719F8B] via-[#88B69A] to-[#6A95BC]" />

          <div className="p-6 sm:p-10">

            {/* En-tête */}

            <div className="text-center">

              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2ED] text-[#527D68]">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-8 w-8"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="11"
                    width="16"
                    height="11"
                    rx="3"
                  />
                  <path d="M8 11V6a4 4 0 0 1 8 0v5" />
                  <path d="M12 15v3" />
                </svg>

              </div>

              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#527D68]">
                Maison de Santé Aéromed
              </p>

              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                Espace professionnels
              </h1>

              <p className="mt-4 text-sm leading-7 text-slate-500">
                Bienvenue dans votre espace personnel.
              </p>

            </div>

            {/* Formulaire de connexion */}

            <form
              onSubmit={handleLogin}
              aria-busy={isLoading}
              className="mt-9 space-y-5"
            >

              {/* Adresse e-mail */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Adresse e-mail
                </label>

                <div className="relative">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  >
                    <rect
                      x="2"
                      y="4"
                      width="20"
                      height="16"
                      rx="3"
                    />
                    <path d="m2 7 10 6 10-6" />
                  </svg>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    disabled={isLoading}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    placeholder="prenom.nom@exemple.fr"
                    className={inputClass}
                  />

                </div>

              </div>

              {/* Mot de passe */}

              <div>

                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">

                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-slate-700"
                  >
                    Mot de passe
                  </label>

                  <Link
                    href="/mot-de-passe-oublie"
                    className="text-xs font-medium text-[#527D68] transition hover:text-[#426653] hover:underline"
                  >
                    Mot de passe oublié ?
                  </Link>

                </div>

                <div className="relative">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  >
                    <rect
                      x="4"
                      y="11"
                      width="16"
                      height="11"
                      rx="3"
                    />
                    <path d="M8 11V6a4 4 0 0 1 8 0v5" />
                  </svg>

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="Votre mot de passe"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    disabled={isLoading}
                    aria-controls="password"
                    aria-pressed={showPassword}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 transition hover:text-[#527D68]"
                  >

                    {showPassword ? (

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="m3 3 18 18" />
                        <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7" />
                        <path d="M9.9 5.2A11 11 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.7" />
                        <path d="M6.5 6.5C3.6 8.5 2 12 2 12s4 7 10 7a10 10 0 0 0 5.5-1.7" />
                      </svg>

                    ) : (

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>

                    )}

                  </button>

                </div>

              </div>

              {/* Message d'erreur */}

              {error && (

                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>

              )}

              {/* Bouton principal */}

              <button
                type="submit"
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#527D68] px-5 py-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#426653] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >

                {isLoading ? (

                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                    />

                    Connexion en cours...
                  </>

                ) : (

                  <>
                    Se connecter

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </>

                )}

              </button>

            </form>

            {/* Séparateur */}

            <div className="my-8 flex items-center gap-4">

              <div className="h-px flex-1 bg-slate-200" />

              <span className="shrink-0 text-xs text-slate-400">
                Première connexion ?
              </span>

              <div className="h-px flex-1 bg-slate-200" />

            </div>

            {/* Inscription */}

            <div className="text-center">

              <p className="text-sm leading-6 text-slate-500">
                Rejoignez l&apos;espace professionnel
                de la MSP Aéromed.
              </p>

              <Link
                href="/inscription"
                className="group mt-5 flex w-full items-center justify-center gap-3 rounded-xl border border-[#B5CFC0] bg-white px-5 py-3.5 text-sm font-semibold text-[#527D68] transition hover:border-[#719F8B] hover:bg-[#F0F5F2]"
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M19 8v6M22 11h-6" />
                </svg>

                Créer mon compte

              </Link>

              <p className="mt-3 text-xs leading-6 text-slate-400">
                Un code d&apos;inscription vous sera demandé.
              </p>

            </div>

          </div>

        </div>

        {/* Retour au site */}

        <div className="mt-8 text-center">

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-[#527D68]"
          >
            <span aria-hidden="true">←</span>
            Retour au site Aéromed
          </Link>

        </div>

        <p className="mx-auto mt-6 max-w-xs text-center text-xs leading-6 text-slate-400">
          Espace réservé aux professionnels autorisés
          de la Maison de Santé Aéromed.
        </p>

      </div>

    </main>
  );
}
