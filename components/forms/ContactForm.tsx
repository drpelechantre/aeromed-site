
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type Props = {
  eyebrow?: string;
  title?: string;
  description?: string;
  subjects?: { label: string }[];
  buttonLabel?: string;
  successMessage?: string;
};

const defaultSubjects = [
  { label: "Partenariat et collaboration" },
  { label: "Recrutement et installation" },
  { label: "Recherche et projets de santé" },
  { label: "Formation et accueil d'étudiants" },
  { label: "Relations institutionnelles" },
  { label: "Presse et communication" },
  { label: "Fonctionnement général de la MSP" },
  { label: "Autre demande non médicale" },
];

const defaultErrorMessage =
  "Une erreur est survenue lors de l'envoi. Merci de réessayer ultérieurement.";

export default function ContactForm({
  eyebrow = "Échanger avec Aéromed",
  title = "Contact institutionnel et professionnel",
  description = "Vous souhaitez échanger avec la Maison de Santé Aéromed au sujet d'un partenariat, d'un projet ou de son fonctionnement ?",
  subjects = defaultSubjects,
  buttonLabel = "Envoyer mon message",
  successMessage = "Votre message a bien été transmis à la Maison de Santé Aéromed.",
}: Props) {
  const [confirmed, setConfirmed] = useState(false);

  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [errorMessage, setErrorMessage] = useState("");

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#88B69A] focus:ring-4 focus:ring-[#88B69A]/10";

  const labelClass =
    "block mb-2 text-sm font-medium text-slate-700";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!confirmed || status === "loading") return;

    const form = event.currentTarget;

    const data = Object.fromEntries(
      new FormData(form).entries()
    );

    setErrorMessage("");
    setStatus("loading");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          confirmed,
        }),
      });

      // Récupération du message renvoyé par l'API

      if (!response.ok) {
        const result = await response
          .json()
          .catch(() => null);

        setErrorMessage(
          typeof result?.error === "string" &&
          result.error.trim()
            ? result.error
            : defaultErrorMessage
        );

        setStatus("error");
        return;
      }

      // Envoi réussi

      setStatus("success");
      setConfirmed(false);
      form.reset();

    } catch {
      setErrorMessage(defaultErrorMessage);
      setStatus("error");
    }
  }

  return (
    <section className="py-16 md:py-24 bg-[#F8FAF9]">
      <div className="max-w-4xl mx-auto px-6">

        {/* Introduction */}

        <div className="mb-10">
          <div className="text-xs uppercase tracking-[0.25em] text-slate-500 mb-4">
            {eyebrow}
          </div>

          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
            {title}
          </h2>

          <p className="mt-5 text-lg text-slate-600 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Avertissement obligatoire */}

        <div className="mb-8 rounded-[28px] border border-[#D5E4DB] bg-gradient-to-br from-[#E8F1EB] to-[#E8EEF6] p-6 md:p-8">

          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-semibold text-slate-700">
              i
            </span>

            <h3 className="font-semibold text-slate-900">
              Important — Avant de nous contacter
            </h3>
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-slate-700">

            <p>
              Ce formulaire est exclusivement destiné aux
              échanges concernant la Maison de Santé
              Pluriprofessionnelle Aéromed en tant que
              structure de coordination.
            </p>

            <p className="font-semibold text-slate-900">
              Il ne permet EN AUCUN CAS de solliciter
              un rendez-vous médical ou paramédical,
              un avis médical, une ordonnance ou toute
              demande relative aux soins ou au suivi
              individuel d'un patient.
            </p>

            <p>
              Pour toute demande concernant votre santé,
              veuillez contacter directement le cabinet
              ou le professionnel de santé concerné.
            </p>

            <Link
              href="/rdv"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-medium text-slate-700 border border-white shadow-sm hover:shadow-md transition"
            >
              Accéder à la page Rendez-vous →
            </Link>

          </div>
        </div>

        {/* Formulaire */}

        <form
          onSubmit={handleSubmit}
          className="rounded-[32px] bg-white border border-slate-100 shadow-sm p-6 md:p-10 space-y-6"
        >

          <div className="grid md:grid-cols-2 gap-6">

            <div>
              <label htmlFor="lastName" className={labelClass}>
                Nom *
              </label>

              <input
                id="lastName"
                name="lastName"
                autoComplete="family-name"
                required
                maxLength={100}
                className={inputClass}
                placeholder="Votre nom"
              />
            </div>

            <div>
              <label htmlFor="firstName" className={labelClass}>
                Prénom *
              </label>

              <input
                id="firstName"
                name="firstName"
                autoComplete="given-name"
                required
                maxLength={100}
                className={inputClass}
                placeholder="Votre prénom"
              />
            </div>

          </div>

          <div>
            <label htmlFor="organization" className={labelClass}>
              Structure ou organisme
            </label>

            <input
              id="organization"
              name="organization"
              autoComplete="organization"
              maxLength={200}
              className={inputClass}
              placeholder="Entreprise, association, établissement..."
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Adresse e-mail *
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              className={inputClass}
              placeholder="contact@exemple.fr"
            />
          </div>

          <div>
            <label htmlFor="subject" className={labelClass}>
              Objet de votre demande *
            </label>

            <select
              id="subject"
              name="subject"
              required
              defaultValue=""
              className={inputClass}
            >
              <option value="" disabled>
                Sélectionner un motif
              </option>

              {subjects.map((subject, index) => (
                <option
                  key={index}
                  value={subject.label}
                >
                  {subject.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="message" className={labelClass}>
              Votre message *
            </label>

            <textarea
              id="message"
              name="message"
              required
              rows={7}
              maxLength={3000}
              className={`${inputClass} resize-y`}
              placeholder="Décrivez votre demande..."
            />

            <p className="mt-2 text-xs text-slate-500">
              Merci de ne transmettre aucune donnée
              personnelle de santé ni information médicale
              concernant un patient.
            </p>
          </div>

          {/* Champ invisible antispam */}

          <div className="hidden" aria-hidden="true">
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {/* Confirmation obligatoire */}

          <label className="flex items-start gap-4 rounded-2xl bg-slate-50 border border-slate-100 p-5 cursor-pointer">

            <input
              type="checkbox"
              required
              checked={confirmed}
              onChange={(event) =>
                setConfirmed(event.target.checked)
              }
              className="mt-1 h-5 w-5 shrink-0 accent-[#608777]"
            />

            <span className="text-sm leading-relaxed text-slate-700">
              Je confirme que ma demande ne concerne
              ni une prise de rendez-vous médical ou
              paramédical, ni une demande de soins,
              ni le suivi individuel d'un patient.
            </span>

          </label>

          {/* Bouton d'envoi */}

          <button
            type="submit"
            disabled={!confirmed || status === "loading"}
            className="w-full rounded-2xl bg-slate-900 px-6 py-4 font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {status === "loading"
              ? "Envoi en cours..."
              : `${buttonLabel} →`}
          </button>

          {/* Messages de retour */}

          <div aria-live="polite">

            {status === "success" && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5 text-sm text-emerald-800">
                {successMessage}
              </div>
            )}

            {status === "error" && (
              <div className="rounded-2xl bg-red-50 border border-red-100 p-5 text-sm text-red-800">
                {errorMessage || defaultErrorMessage}
              </div>
            )}

          </div>

          {/* Information sur les données */}

          <p className="text-xs text-center leading-relaxed text-slate-500">
            Les informations saisies sont destinées au
            traitement de votre demande par la MSP Aéromed.
            Ce formulaire n'est pas un canal de communication
            médicale.
          </p>

        </form>

        {/* Rappel urgences */}

        <div className="mt-8 text-center text-sm text-slate-500">
          En cas d'urgence médicale, contactez le{" "}
          <a href="tel:15" className="font-semibold text-slate-800">
            15
          </a>
          {" "}ou le{" "}
          <a href="tel:112" className="font-semibold text-slate-800">
            112
          </a>.
        </div>

      </div>
    </section>
  );
}
