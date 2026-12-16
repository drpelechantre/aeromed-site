
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#719F8B] focus:ring-4 focus:ring-[#719F8B]/10 disabled:opacity-60";

const labelClassName =
  "mb-2 block text-sm font-medium text-slate-700";

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {visible ? (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-3 3.7" />
          <path d="M6.5 6.5C3.6 8.5 2 12 2 12s4 7 10 7a9 9 0 0 0 4.5-1.2" />
        </>
      ) : (
        <>
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

function getPasswordStrength(password: string) {
  if (!password) return 0;

  let score = 0;

  if (password.length >= 12) score++;
  if (password.length >= 16) score++;

  if (
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password)
  ) {
    score++;
  }

  if (
    /\d/.test(password) &&
    /[^a-zA-Z0-9]/.test(password)
  ) {
    score++;
  }

  if (password.length < 12) return 1;

  return Math.max(1, score);
}

const strengthLabels = [
  "",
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

export default function RegistrationPage() {
  // Informations personnelles
const [firstName, setFirstName] = useState("");
const [lastName, setLastName] = useState("");
const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [
    passwordConfirmation,
    setPasswordConfirmation,
  ] = useState("");

  const [
    registrationCode,
    setRegistrationCode,
  ] = useState("");

  // Affichage des mots de passe

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  // État du formulaire

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [isSuccess, setIsSuccess] =
    useState(false);

  const [error, setError] = useState("");

  // Robustesse du mot de passe

  const strength = getPasswordStrength(password);

  // Conditions de validation

  const passwordLengthValid =
    password.length >= 12 &&
    password.length <= 128;

  const passwordsMatch =
    passwordConfirmation.length > 0 &&
    password === passwordConfirmation;

  const passwordsMismatch =
    passwordConfirmation.length > 0 &&
    password !== passwordConfirmation;

  const emailValid =
    email.trim().length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email.trim()
    );

  const allFieldsCompleted =
  firstName.trim().length >= 1 &&
  firstName.trim().length <= 100 &&
  lastName.trim().length >= 1 &&
  lastName.trim().length <= 100 &&
  emailValid &&
  password.length > 0 &&
  passwordConfirmation.length > 0 &&
  registrationCode.trim().length > 0 &&
  registrationCode.trim().length <= 256;

  const registrationConditions = [
    {
      label: "Mot de passe de 12 à 128 caractères",
      valid: passwordLengthValid,
    },
    {
      label: "Les deux mots de passe sont identiques",
      valid: passwordsMatch,
    },
    {
      label:
        "Tous les champs obligatoires sont renseignés et valides",
      valid: allFieldsCompleted,
    },
  ];

  const allConditionsValid =
    registrationConditions.every(
      (condition) => condition.valid
    );

  const canSubmit =
    allConditionsValid && !isSubmitting;

  // Transmission du formulaire

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");

    if (!allConditionsValid) {
      setError(
        "Veuillez remplir toutes les conditions de création du compte."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        "/api/auth/register",
        {
          method: "POST",
          credentials: "same-origin",

          headers: {
            "Content-Type": "application/json",
          },

         body: JSON.stringify({
  firstName: firstName.trim(),
lastName: lastName.trim(),
  email: email.trim().toLowerCase(),
  password,
  passwordConfirmation,
  registrationCode:
    registrationCode.trim(),
}),
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message ||
            "Impossible de créer votre compte."
        );
      }

      // Effacement des informations sensibles

      setPassword("");
      setPasswordConfirmation("");
      setRegistrationCode("");

      setShowPassword(false);
      setShowConfirmation(false);

      setIsSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue. Veuillez réessayer."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#F8FAF9] px-5 py-16 md:py-24">

      {/* Décoration de fond */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-[#88B69A]/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-[#6A95BC]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-[540px]">

        {/* Carte principale */}

        <div className="overflow-hidden rounded-[32px] border border-slate-200/70 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.06)]">

          <div className="h-1.5 bg-gradient-to-r from-[#719F8B] via-[#88B69A] to-[#6A95BC]" />

          {isSuccess ? (

            /* Confirmation de création */

            <div className="px-8 py-14 text-center md:px-12">

              <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8F1EB] text-[#527D68]">

                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>

              </div>

              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#719F8B]">
                Inscription terminée
              </p>

              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                Bienvenue chez Aéromed !
              </h1>

              <p className="mt-5 leading-relaxed text-slate-600">
                Votre compte professionnel a bien été
                créé. Vous pouvez désormais vous
                connecter à votre espace personnel
                avec vos identifiants.
              </p>

              <div className="my-7 rounded-2xl bg-slate-50 p-5">

                <p className="text-xs text-slate-500">
                  Votre identifiant de connexion
                </p>

                <p className="mt-2 break-all text-sm font-medium text-slate-800">
                  {email.trim().toLowerCase()}
                </p>

              </div>

              <Link
                href="/connexion"
                className="block rounded-xl bg-[#719F8B] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#608D79]"
              >
                Accéder à la connexion
              </Link>

            </div>

          ) : (

            <div className="px-6 py-9 sm:px-10 md:py-12">

              {/* En-tête */}

              <div className="mb-9 text-center">

                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F1EB] text-[#719F8B]">

                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M19 8v6M22 11h-6" />
                  </svg>

                </div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#719F8B]">
                  Espace professionnel
                </p>

                <h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
                  Créer votre compte
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  Rejoignez l&apos;espace professionnel
                  de la Maison de Santé Aéromed.
                </p>

              </div>

              {/* Formulaire */}

              <form onSubmit={handleSubmit}>

                <fieldset
                  disabled={isSubmitting}
                  className="min-w-0 space-y-5"
                >

                  <p className="text-xs text-slate-500">
                    Tous les champs marqués d&apos;un
                    astérisque (*) sont obligatoires.
                  </p>

                  {/* Identité */}

                {/* Identité */}

<div className="grid gap-5 sm:grid-cols-2">

  {/* Prénom */}

  <div>
    <label
      htmlFor="firstName"
      className={labelClassName}
    >
      Prénom
      <span className="ml-1 text-[#719F8B]">*</span>
    </label>

    <input
      id="firstName"
      type="text"
      autoComplete="given-name"
      placeholder="Camille"
      value={firstName}
      onChange={(e) =>
        setFirstName(e.target.value)
      }
      minLength={1}
      maxLength={100}
      required
      className={inputClassName}
    />
  </div>

  {/* Nom */}

  <div>
    <label
      htmlFor="lastName"
      className={labelClassName}
    >
      Nom
      <span className="ml-1 text-[#719F8B]">*</span>
    </label>

    <input
      id="lastName"
      type="text"
      autoComplete="family-name"
      placeholder="Dupont"
      value={lastName}
      onChange={(e) =>
        setLastName(e.target.value)
      }
      minLength={1}
      maxLength={100}
      required
      className={inputClassName}
    />
  </div>

</div>

                  {/* Adresse e-mail */}

                  <div>

                    <label
                      htmlFor="email"
                      className={labelClassName}
                    >
                      Adresse e-mail
                      <span className="ml-1 text-[#719F8B]">
                        *
                      </span>
                    </label>

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="prenom.nom@exemple.fr"
                      value={email}
                      onChange={(e) =>
                        setEmail(e.target.value)
                      }
                      maxLength={254}
                      required
                      className={inputClassName}
                    />

                    <p className="mt-2 text-xs text-slate-500">
                      Cette adresse sera votre identifiant
                      de connexion.
                    </p>

                  </div>

                  {/* Mot de passe */}

                  <div>

                    <label
                      htmlFor="password"
                      className={labelClassName}
                    >
                      Mot de passe
                      <span className="ml-1 text-[#719F8B]">
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <input
                        id="password"
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        autoComplete="new-password"
                        placeholder="12 caractères minimum"
                        value={password}
                        onChange={(e) =>
                          setPassword(e.target.value)
                        }
                        minLength={12}
                        maxLength={128}
                        required
                        aria-describedby="password-help"
                        className={`${inputClassName} pr-12`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                        aria-label={
                          showPassword
                            ? "Masquer le mot de passe"
                            : "Afficher le mot de passe"
                        }
                        className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 transition hover:text-[#719F8B]"
                      >
                        <EyeIcon visible={showPassword} />
                      </button>

                    </div>

                    {/* Indicateur de robustesse */}

                    {password.length > 0 && (

                      <div className="mt-3">

                        <div className="flex gap-1.5">

                          {[1, 2, 3, 4].map((level) => (

                            <div
                              key={level}
                              className={`h-1.5 flex-1 rounded-full transition-colors ${
                                level <= strength
                                  ? strengthColors[strength]
                                  : "bg-slate-100"
                              }`}
                            />

                          ))}

                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">

                          <p
                            aria-live="polite"
                            className="text-xs text-slate-500"
                          >
                            Robustesse indicative :{" "}
                            <span className="font-medium">
                              {strengthLabels[strength]}
                            </span>
                          </p>

                          <span
                            className={`text-xs font-medium ${
                              passwordLengthValid
                                ? "text-[#527D68]"
                                : "text-slate-400"
                            }`}
                          >
                            {password.length} caractère
                            {password.length > 1
                              ? "s"
                              : ""}
                          </span>

                        </div>

                      </div>

                    )}

                    <p
                      id="password-help"
                      className="mt-2 text-xs leading-relaxed text-slate-500"
                    >
                      Entre 12 et 128 caractères.
                      Privilégiez un mot de passe long,
                      unique ou une phrase secrète.
                    </p>

                  </div>

                  {/* Confirmation du mot de passe */}

                  <div>

                    <label
                      htmlFor="passwordConfirmation"
                      className={labelClassName}
                    >
                      Confirmer le mot de passe
                      <span className="ml-1 text-[#719F8B]">
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <input
                        id="passwordConfirmation"
                        type={
                          showConfirmation
                            ? "text"
                            : "password"
                        }
                        autoComplete="new-password"
                        placeholder="Saisissez à nouveau votre mot de passe"
                        value={passwordConfirmation}
                        onChange={(e) =>
                          setPasswordConfirmation(
                            e.target.value
                          )
                        }
                        maxLength={128}
                        required
                        aria-invalid={passwordsMismatch}
                        className={`${inputClassName} pr-12 ${
                          passwordsMismatch
                            ? "border-red-300"
                            : passwordsMatch
                              ? "border-[#88B69A]"
                              : ""
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmation(
                            !showConfirmation
                          )
                        }
                        aria-label={
                          showConfirmation
                            ? "Masquer la confirmation"
                            : "Afficher la confirmation"
                        }
                        className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 transition hover:text-[#719F8B]"
                      >
                        <EyeIcon
                          visible={showConfirmation}
                        />
                      </button>

                    </div>

                    {passwordsMatch && (

                      <p className="mt-2 flex items-center gap-1.5 text-xs text-[#527D68]">
                        <CheckIcon />
                        Les mots de passe correspondent.
                      </p>

                    )}

                    {passwordsMismatch && (

                      <p className="mt-2 text-xs text-red-500">
                        Les mots de passe ne correspondent
                        pas.
                      </p>

                    )}

                  </div>

                  {/* Code d'inscription MSP */}

                  <div>

                    <label
                      htmlFor="registrationCode"
                      className={labelClassName}
                    >
                      Code d&apos;inscription MSP
                      <span className="ml-1 text-[#719F8B]">
                        *
                      </span>
                    </label>

                    <input
                      id="registrationCode"
                      type="password"
                      autoComplete="off"
                      placeholder="Code communiqué par la MSP"
                      value={registrationCode}
                      onChange={(e) =>
                        setRegistrationCode(
                          e.target.value
                        )
                      }
                      maxLength={256}
                      required
                      className={inputClassName}
                    />

                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      Ce code permet de réserver les
                      inscriptions aux professionnels de
                      la MSP. Il ne sera plus demandé
                      lors de vos prochaines connexions.
                    </p>

                  </div>

                  {/* Confidentialité */}

                  <div className="flex items-start gap-3 rounded-2xl border border-[#719F8B]/10 bg-[#F0F5F2] p-4">

                    <div className="shrink-0 text-[#719F8B]">
                      <ShieldIcon />
                    </div>

                    <div>

                      <p className="text-xs font-semibold text-[#527D68]">
                        Un compte personnel et sécurisé
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Votre mot de passe est stocké
                        sous forme hachée. Il ne peut
                        pas être consulté depuis
                        l&apos;interface
                        d&apos;administration.
                      </p>

                    </div>

                  </div>

                  {/* Checklist dynamique */}

                  <div
                    className={`space-y-3 rounded-2xl border p-4 transition-colors duration-300 ${
                      allConditionsValid
                        ? "border-[#88B69A]/40 bg-[#F0F5F2]"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >

                    <div className="flex items-center justify-between gap-2">

                      <p className="text-xs font-semibold text-slate-700">
                        Conditions de création du compte
                      </p>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          allConditionsValid
                            ? "bg-[#DCEBE2] text-[#527D68]"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {
                          registrationConditions.filter(
                            (condition) => condition.valid
                          ).length
                        }
                        /3
                      </span>

                    </div>

                    {/* Barre de progression */}

                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-slate-200"
                      role="progressbar"
                      aria-label="Conditions remplies"
                      aria-valuemin={0}
                      aria-valuemax={3}
                      aria-valuenow={
                        registrationConditions.filter(
                          (condition) => condition.valid
                        ).length
                      }
                    >

                      <div
                        className="h-full rounded-full bg-[#719F8B] transition-all duration-500"
                        style={{
                          width: `${
                            (
                              registrationConditions.filter(
                                (condition) =>
                                  condition.valid
                              ).length / 3
                            ) * 100
                          }%`,
                        }}
                      />

                    </div>

                    {/* Conditions individuelles */}

                    <div className="space-y-3">

                      {registrationConditions.map(
                        (condition) => (

                          <div
                            key={condition.label}
                            className={`flex items-center gap-2.5 text-xs transition-colors duration-300 ${
                              condition.valid
                                ? "text-[#527D68]"
                                : "text-slate-500"
                            }`}
                          >

                            <span
                              aria-hidden="true"
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                                condition.valid
                                  ? "border-[#719F8B] bg-[#719F8B] text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              {condition.valid && (
                                <CheckIcon />
                              )}
                            </span>

                            <span>
                              {condition.label}

                              <span className="sr-only">
                                {condition.valid
                                  ? " : condition remplie"
                                  : " : condition non remplie"}
                              </span>
                            </span>

                          </div>

                        )
                      )}

                    </div>

                    {/* Confirmation des conditions */}

                    {allConditionsValid && (

                      <div
                        role="status"
                        className="border-t border-[#719F8B]/15 pt-3"
                      >

                        <p className="flex items-center gap-2 text-xs font-medium text-[#527D68]">
                          <CheckIcon />
                          Toutes les conditions sont
                          remplies.
                        </p>

                      </div>

                    )}

                  </div>

                  {/* Message d'erreur */}

                  {error && (

                    <div
                      role="alert"
                      className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                      {error}
                    </div>

                  )}

                  {/* Bouton de création du compte */}

                  <div>

                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#719F8B] px-6 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#608D79] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                    >

                      {isSubmitting && (

                        <span
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                        />

                      )}

                      {isSubmitting
                        ? "Création du compte..."
                        : "Créer mon compte"}

                    </button>

                    {!allConditionsValid && (

                      <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
                        Veuillez remplir toutes les
                        conditions pour poursuivre.
                      </p>

                    )}

                  </div>

                </fieldset>

              </form>

              {/* Lien vers la connexion */}

              <div className="mt-8 border-t border-slate-100 pt-6 text-center">

                <p className="text-sm text-slate-500">
                  Vous avez déjà un compte ?
                </p>

                <Link
                  href="/connexion"
                  className="mt-2 inline-block text-sm font-semibold text-[#527D68] transition hover:underline"
                >
                  Se connecter
                </Link>

              </div>

            </div>

          )}

        </div>

        {/* Retour au site public */}

        <div className="mt-7 text-center">

          <Link
            href="/"
            className="text-sm text-slate-500 transition hover:text-[#719F8B]"
          >
            ← Retour au site Aéromed
          </Link>

        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          Maison de Santé Pluriprofessionnelle Aéromed
          <span className="mx-2">•</span>
          Toulouse
        </p>

      </div>

    </section>
  );
}
