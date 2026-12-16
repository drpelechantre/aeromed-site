
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const normalizedEmail = email.trim().toLowerCase();

  const emailValid =
    normalizedEmail.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      normalizedEmail
    );

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!emailValid || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        "/api/users/forgot-password",
        {
          method: "POST",
          credentials: "same-origin",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: normalizedEmail,
          }),
        }
      );

      if (response.status === 429) {
        setError(
          "Trop de demandes ont été effectuées. Veuillez réessayer ultérieurement."
        );
        return;
      }

      if (response.status >= 500) {
        setError(
          "Le service est temporairement indisponible. Veuillez réessayer dans quelques instants."
        );
        return;
      }

      // Ne pas révéler si le compte existe.
      setIsSuccess(true);

    } catch {
      setError(
        "Une erreur de connexion est survenue. Veuillez réessayer."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-[80vh] bg-gradient-to-br from-[#F8FAF9] via-white to-[#EDF5F0] px-4 py-16 sm:py-24">

      <div className="mx-auto max-w-md">

        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-xl shadow-slate-900/5">

          <div className="h-1.5 bg-gradient-to-r from-[#719F8B] via-[#88B69A] to-[#6A95BC]" />

          <div className="p-7 sm:p-10">

            {isSuccess ? (

              <div
                className="text-center"
                role="status"
              >

                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF2ED]">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-9 w-9 text-[#527D68]"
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

                </div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#527D68]">
                  Demande enregistrée
                </p>

                <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                  Consultez votre messagerie
                </h1>

                <p className="mt-5 text-sm leading-7 text-slate-600">
                  Si un compte est associé à cette
                  adresse e-mail, vous recevrez un
                  lien permettant de réinitialiser
                  votre mot de passe.
                </p>

                <div className="mt-5 break-all rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-700">
                  {normalizedEmail}
                </div>

                <div className="mt-6 rounded-xl bg-[#F0F5F2] p-5 text-left">

                  <h2 className="text-sm font-semibold text-[#527D68]">
                    Vous ne recevez pas le message ?
                  </h2>

                  <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                    <li>
                      • Vérifiez vos courriers indésirables.
                    </li>
                    <li>
                      • Vérifiez votre adresse e-mail.
                    </li>
                    <li>
                      • Patientez quelques minutes.
                    </li>
                  </ul>

                </div>

                <Link
                  href="/connexion"
                  className="mt-8 block rounded-xl bg-[#527D68] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#426653]"
                >
                  Retour à la connexion
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setIsSuccess(false);
                    setError("");
                    setEmail("");
                  }}
                  className="mt-5 text-sm font-medium text-slate-500 transition hover:text-[#527D68]"
                >
                  Utiliser une autre adresse
                </button>

              </div>

            ) : (

              <>

                <div className="text-center">

                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2ED]">

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-8 w-8 text-[#527D68]"
                      aria-hidden="true"
                    >
                      <circle cx="8" cy="15" r="5" />
                      <path d="m11.5 11.5 9-9" />
                      <path d="m17 6 3 3" />
                      <path d="m14 9 3 3" />
                    </svg>

                  </div>

                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#527D68]">
                    Espace professionnel
                  </p>

                  <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                    Mot de passe oublié ?
                  </h1>

                  <p className="mt-4 text-sm leading-7 text-slate-500">
                    Renseignez l'adresse e-mail
                    associée à votre compte pour
                    recevoir un lien de réinitialisation.
                  </p>

                </div>

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-5"
                >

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
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={email}
                        disabled={isSubmitting}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setError("");
                        }}
                        placeholder="vous@exemple.fr"
                        className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#719F8B] focus:ring-4 focus:ring-[#719F8B]/10 disabled:bg-slate-50"
                      />

                    </div>

                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={
                      !emailValid || isSubmitting
                    }
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#527D68] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#426653] disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    {isSubmitting && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    )}

                    {isSubmitting
                      ? "Envoi en cours..."
                      : "Envoyer le lien de réinitialisation"}

                  </button>

                </form>

                <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#DCE8E0] bg-[#F8FAF9] p-4">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#719F8B]"
                    aria-hidden="true"
                  >
                    <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>

                  <p className="text-xs leading-6 text-slate-500">
                    Pour votre sécurité, le lien de
                    réinitialisation est personnel
                    et valable pendant 30 minutes.
                  </p>

                </div>

                <div className="mt-8 border-t border-slate-100 pt-6 text-center">

                  <Link
                    href="/connexion"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#527D68] transition hover:text-[#426653]"
                  >
                    <span aria-hidden="true">←</span>
                    Retour à la connexion
                  </Link>

                </div>

              </>

            )}

          </div>

        </div>

        <p className="mt-8 text-center text-xs leading-6 text-slate-400">
          Maison de Santé Pluriprofessionnelle Aéromed
        </p>

      </div>

    </main>
  );
}
