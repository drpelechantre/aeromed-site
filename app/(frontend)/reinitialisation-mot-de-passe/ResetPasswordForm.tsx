
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

type Props = {
  token: string;
};

export default function ResetPasswordForm({
  token,
}: Props) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const tokenPresent =
    token.length > 0 && token.length <= 512;

  const lengthValid =
    password.length >= 12 &&
    password.length <= 128;

  const passwordsMatch =
    confirmation.length > 0 &&
    password === confirmation;

  const conditions = [
    {
      label: "Entre 12 et 128 caractères",
      valid: lengthValid,
    },
    {
      label: "Les deux mots de passe correspondent",
      valid: passwordsMatch,
    },
  ];

  const strength = [
    password.length >= 12,
    password.length >= 16,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;

  const strengthLabels = [
    "Très faible",
    "Faible",
    "Moyen",
    "Robuste",
    "Très robuste",
  ];

  const strengthColors = [
    "bg-slate-200",
    "bg-red-400",
    "bg-amber-400",
    "bg-[#88B69A]",
    "bg-[#527D68]",
  ];

  const canSubmit =
    tokenPresent &&
    lengthValid &&
    passwordsMatch &&
    !isSubmitting;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!canSubmit) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        "/api/users/reset-password",
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(
            "Trop de tentatives. Veuillez réessayer ultérieurement."
          );
        }

        if (response.status >= 500) {
          throw new Error(
            "Le service est temporairement indisponible."
          );
        }

        throw new Error(
          "La réinitialisation a échoué. Votre lien est peut-être expiré ou a déjà été utilisé."
        );
      }

      setPassword("");
      setConfirmation("");
      setIsSuccess(true);

      // Payload peut connecter automatiquement
      // l'utilisateur après la réinitialisation.
      // Nous fermons cette session avant une
      // nouvelle connexion volontaire.

      try {
        await fetch("/api/users/logout", {
          method: "POST",
          credentials: "same-origin",
        });
      } catch {
        // Le mot de passe a déjà été modifié.
      }

      // Retirer le jeton de l'adresse affichée.
      window.history.replaceState(
        null,
        "",
        "/reinitialisation-mot-de-passe"
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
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

              <div className="text-center" role="status">

                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF2ED]">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-10 w-10 text-[#527D68]"
                    aria-hidden="true"
                  >
                    <path d="m5 12 4 4L19 6" />
                  </svg>

                </div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#527D68]">
                  Réinitialisation réussie
                </p>

                <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                  Mot de passe modifié !
                </h1>

                <p className="mt-5 text-sm leading-7 text-slate-600">
                  Votre nouveau mot de passe a bien été
                  enregistré. Vous pouvez désormais
                  accéder à votre espace professionnel.
                </p>

                <Link
                  href="/connexion"
                  className="mt-8 block rounded-xl bg-[#527D68] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#426653]"
                >
                  Me connecter
                </Link>

              </div>

            ) : !tokenPresent ? (

              <div className="text-center">

                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-3xl text-amber-600">
                  !
                </div>

                <h1 className="text-2xl font-semibold text-slate-900">
                  Lien de réinitialisation invalide
                </h1>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  Ce lien est incomplet ou incorrect.
                  Veuillez effectuer une nouvelle demande.
                </p>

                <Link
                  href="/mot-de-passe-oublie"
                  className="mt-8 block rounded-xl bg-[#527D68] px-5 py-4 text-sm font-semibold text-white"
                >
                  Demander un nouveau lien
                </Link>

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
                    Espace professionnel · Sécurité
                  </p>

                  <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                    Nouveau mot de passe
                  </h1>

                  <p className="mt-4 text-sm leading-7 text-slate-500">
                    Choisissez un nouveau mot de passe
                    pour sécuriser votre compte Aéromed.
                  </p>

                </div>

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-5"
                >

                  <div>

                    <label
                      htmlFor="password"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Nouveau mot de passe
                    </label>

                    <div className="relative">

                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        maxLength={128}
                        value={password}
                        disabled={isSubmitting}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          setError("");
                        }}
                        className="w-full rounded-xl border border-slate-200 py-3.5 pl-4 pr-24 text-sm outline-none transition focus:border-[#719F8B] focus:ring-4 focus:ring-[#719F8B]/10"
                        placeholder="Votre nouveau mot de passe"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#527D68]"
                      >
                        {showPassword
                          ? "Masquer"
                          : "Afficher"}
                      </button>

                    </div>

                    {password.length > 0 && (

                      <div className="mt-3">

                        <div className="flex gap-1.5">

                          {[1, 2, 3, 4].map((level) => (
                            <div
                              key={level}
                              className={`h-1.5 flex-1 rounded-full transition-colors ${
                                level <= strength
                                  ? strengthColors[strength]
                                  : "bg-slate-200"
                              }`}
                            />
                          ))}

                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          Robustesse indicative :{" "}
                          {strengthLabels[strength]}
                        </p>

                      </div>

                    )}

                  </div>

                  <div>

                    <label
                      htmlFor="confirmation"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Confirmer le mot de passe
                    </label>

                    <div className="relative">

                      <input
                        id="confirmation"
                        type={
                          showConfirmation
                            ? "text"
                            : "password"
                        }
                        autoComplete="new-password"
                        required
                        maxLength={128}
                        value={confirmation}
                        disabled={isSubmitting}
                        onChange={(event) => {
                          setConfirmation(event.target.value);
                          setError("");
                        }}
                        className="w-full rounded-xl border border-slate-200 py-3.5 pl-4 pr-24 text-sm outline-none transition focus:border-[#719F8B] focus:ring-4 focus:ring-[#719F8B]/10"
                        placeholder="Confirmez votre mot de passe"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmation(!showConfirmation)
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#527D68]"
                      >
                        {showConfirmation
                          ? "Masquer"
                          : "Afficher"}
                      </button>

                    </div>

                  </div>

                  <div className="rounded-xl border border-[#DCE8E0] bg-[#F8FAF9] p-4">

                    <div className="mb-4 flex items-center justify-between">

                      <p className="text-xs font-semibold text-slate-700">
                        Conditions de validation
                      </p>

                      <span className="text-xs font-medium text-[#527D68]">
                        {conditions.filter((c) => c.valid).length}/2
                      </span>

                    </div>

                    <div className="space-y-3">

                      {conditions.map((condition) => (

                        <div
                          key={condition.label}
                          className="flex items-center gap-3"
                        >

                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
                              condition.valid
                                ? "bg-[#527D68] text-white"
                                : "border border-slate-300 text-slate-400"
                            }`}
                          >
                            {condition.valid ? "✓" : "–"}
                          </span>

                          <span
                            className={`text-xs ${
                              condition.valid
                                ? "text-[#527D68]"
                                : "text-slate-500"
                            }`}
                          >
                            {condition.label}
                          </span>

                        </div>

                      ))}

                    </div>

                  </div>

                  {error && (

                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
                    >

                      {error}

                      <Link
                        href="/mot-de-passe-oublie"
                        className="mt-3 block font-semibold underline"
                      >
                        Demander un nouveau lien
                      </Link>

                    </div>

                  )}

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#527D68] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#426653] disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    {isSubmitting && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    )}

                    {isSubmitting
                      ? "Modification en cours..."
                      : "Enregistrer mon nouveau mot de passe"}

                  </button>

                </form>

                <div className="mt-8 border-t border-slate-100 pt-6 text-center">

                  <Link
                    href="/connexion"
                    className="text-sm font-medium text-[#527D68] hover:underline"
                  >
                    ← Retour à la connexion
                  </Link>

                </div>

              </>

            )}

          </div>

        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          Maison de Santé Pluriprofessionnelle Aéromed
        </p>

      </div>

    </main>
  );
}
