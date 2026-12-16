
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import PhotoUpload from "@/components/ui/PhotoUpload";

type InitialContribution = {
  id: string;
  fields: Record<string, string | boolean>;
  publicationConsent: boolean;
  photoConsent: boolean;
  status: string;
  privatePhotoId: string | null;
};

type Props = {
  eyebrow?: string;
  title?: string;
  description?: string;
  showProgress?: boolean;
  successTitle?: string;
  successMessage?: string;
  initialContribution?: InitialContribution | null;
};

type Field = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "email" | "url" | "checkbox";
  required?: boolean;
  placeholder?: string;
};

const steps: {
  title: string;
  description: string;
  fields: Field[];
}[] = [
  {
    title: "Identité professionnelle",
    description: "Commençons par faire connaissance.",
    fields: [
      { name: "fullName", label: "Nom et prénom", required: true },
      { name: "profession", label: "Profession", required: true },
      { name: "specialty", label: "Spécialité" },
      { name: "contactEmail", label: "E-mail de contact interne", type: "email" },
    ],
  },
  {
    title: "Présentation et compétences",
    description: "Présentez votre activité aux patients.",
    fields: [
      {
        name: "biography",
        label: "Présentation professionnelle",
        type: "textarea",
        placeholder: "Quelques lignes pour présenter votre activité...",
      },
      {
        name: "expertise",
        label: "Activités et compétences spécifiques",
        type: "textarea",
      },
      {
        name: "qualifications",
        label: "Diplômes et formations complémentaires",
        type: "textarea",
      },
      {
        name: "career",
        label: "Parcours professionnel",
        type: "textarea",
      },
      {
        name: "languages",
        label: "Langues parlées en consultation",
      },
    ],
  },
  {
    title: "Informations pratiques",
    description: "Facilitons l'accès aux soins pour les patients.",
    fields: [
      { name: "location", label: "Pôle, étage et localisation" },
      { name: "phone", label: "Téléphone professionnel ou secrétariat" },
      {
        name: "appointmentUrl",
        label: "Lien de prise de rendez-vous",
        type: "url",
      },
      {
        name: "openingHours",
        label: "Jours et horaires de consultation",
        type: "textarea",
      },
      {
        name: "appointmentInstructions",
        label: "Modalités de prise de rendez-vous",
        type: "textarea",
        placeholder: "Nouveaux patients, adressage, téléconsultation...",
      },
      {
        name: "patientInstructions",
        label: "Informations utiles aux patients",
        type: "textarea",
      },
      {
        name: "billing",
        label: "Conventionnement et tarifs",
        type: "textarea",
      },
    ],
  },
  {
    title: "Vie de la maison de santé",
    description: "Valorisons notre dynamique collective.",
    fields: [
      {
        name: "protocols",
        label: "Protocoles pluriprofessionnels",
        type: "textarea",
      },
      {
        name: "projects",
        label: "Projets de santé",
        type: "textarea",
      },
      {
        name: "prevention",
        label: "Actions de prévention",
        type: "textarea",
      },
      {
        name: "research",
        label: "Activités de recherche",
        type: "textarea",
      },
      {
        name: "teaching",
        label: "Pédagogie et accueil de stagiaires",
        type: "textarea",
      },
    ],
  },
  {
    title: "Pour aller plus loin",
    description: "Partagez vos idées et vos souhaits.",
    fields: [
      {
        name: "dedicatedPage",
        label: "Je souhaiterais disposer d'une page dédiée à une activité",
        type: "checkbox",
      },
      {
        name: "additionalContent",
        label: "Contenus complémentaires à publier",
        type: "textarea",
      },
      {
        name: "resources",
        label: "Liens et ressources utiles",
        type: "textarea",
      },
      {
        name: "suggestions",
        label: "Suggestions concernant le site internet",
        type: "textarea",
      },
      {
        name: "publicationConsent",
        label: "J'autorise la publication des informations transmises et destinées au site internet.",
        type: "checkbox",
      },
    ],
  },
];

const statusLabels: Record<string, string> = {
  pending: "En attente de validation",
  review: "En cours de relecture",
  incomplete: "À compléter",
  approved: "Validée",
  published: "Publiée",
  archived: "Archivée",
};

export default function ContributionForm({
  eyebrow = "Espace professionnels",
  title = "Construisons ensemble notre site",
  description = "Renseignez les informations que vous souhaitez partager sur le site internet de la Maison de Santé Aéromed.",
  showProgress = true,
  successTitle,
  successMessage,
  initialContribution = null,
}: Props) {
  const isEditing = Boolean(initialContribution);

  const [step, setStep] = useState(0);

  const [formData, setFormData] = useState<
    Record<string, string | boolean>
  >(() => ({
    ...(initialContribution?.fields ?? {}),
    publicationConsent:
      initialContribution?.publicationConsent ?? false,
  }));

  const [photo, setPhoto] = useState<File | null>(null);

  const [photoConsent, setPhotoConsent] = useState(
    initialContribution?.photoConsent ?? false
  );

  const [removeExistingPhoto, setRemoveExistingPhoto] =
    useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const currentStep = steps[step];
  const progress = ((step + 1) / steps.length) * 100;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-[#88B69A] focus:ring-4 focus:ring-[#88B69A]/10 disabled:opacity-60";

  const hasExistingPhoto = Boolean(
    initialContribution?.privatePhotoId && !removeExistingPhoto
  );

  const hasPhoto = Boolean(photo || hasExistingPhoto);

  const existingPhotoUrl =
    hasExistingPhoto && !photo
      ? `/api/contributions/photo/${initialContribution?.privatePhotoId}`
      : null;

  const currentStatus = initialContribution?.status
    ? statusLabels[initialContribution.status] ??
      initialContribution.status
    : null;

  function updateField(
    name: string,
    value: string | boolean
  ) {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function goToStep(index: number) {
    setStep(index);
    setError("");
  }

  function handlePhotoChange(file: File | null) {
  setPhoto(file);

  if (file) {
    setRemoveExistingPhoto(false);

    // Une nouvelle photographie nécessite
    // un nouveau consentement explicite.
    setPhotoConsent(false);
  }

  setError("");
}

  function handleRemoveExistingPhoto() {
    setRemoveExistingPhoto(true);
    setPhoto(null);
    setPhotoConsent(false);
    setError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting || isSubmitted) return;

    setError("");

    if (step < steps.length - 1) {
      goToStep(step + 1);
      return;
    }

   if (photo && !photoConsent) {
  setStep(0);
  setError(
    "Veuillez autoriser explicitement l'utilisation de votre nouvelle photographie pour poursuivre."
  );
  return;
}

    setIsSubmitting(true);

    try {
      const submission = new FormData();

      submission.append(
        "contribution",
        JSON.stringify({
          ...formData,
          photoConsent: hasPhoto && photoConsent,
          removeExistingPhoto,
        })
      );

      if (photo) {
        submission.append("photo", photo);
      }

      const response = await fetch(
        "/api/contributions/submit",
        {
          method: "POST",
          credentials: "same-origin",
          body: submission,
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message ||
            "Impossible d'enregistrer votre contribution."
        );
      }

      setPhoto(null);
      setIsSubmitted(true);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Une erreur inattendue est survenue."
      );

    } finally {
      setIsSubmitting(false);
    }
  }

  // Écran de confirmation

  if (isSubmitted) {
    return (
      <section className="bg-[#F8FAF9] px-6 py-24">
        <div className="mx-auto max-w-2xl rounded-[32px] border border-slate-100 bg-white p-10 text-center shadow-xl shadow-slate-200/30 md:p-16">

          <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-[#E8F1EB] text-5xl text-[#527D68]">
            ✓
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#719F8B]">
            {isEditing ? "Modifications enregistrées" : "Contribution enregistrée"}
          </p>

          <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
            {successTitle ??
              (isEditing
                ? "Vos modifications ont bien été transmises !"
                : "Merci pour votre contribution !")}
          </h2>

          <p className="mt-5 leading-relaxed text-slate-500">
            {successMessage ??
              (isEditing
                ? "Vos nouvelles informations ont été enregistrées et seront examinées par l'équipe chargée du site."
                : "Vos informations ont bien été transmises. Elles seront relues avant leur publication sur le site internet.")}
          </p>

          <div className="mt-8 rounded-2xl bg-[#F8FAF9] p-5 text-sm text-slate-500">
            Vous pouvez retrouver votre contribution depuis votre espace professionnel.
          </div>

          <a
            href="/espace-pro"
            className="mt-8 inline-flex rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Retour à mon espace professionnel
          </a>

        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#F8FAF9] px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-4xl">

        {/* En-tête */}

        <div className="mb-12 text-center">

          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#719F8B]">
            {eyebrow}
          </p>

          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 lg:text-5xl">
            {title}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-slate-500">
            {description}
          </p>

        </div>

        {/* Statut de la contribution existante */}

        {initialContribution && (
          <div className="mb-8 rounded-2xl border border-[#DCE9E1] bg-white p-5 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Votre contribution existe déjà
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Vous pouvez modifier vos informations ci-dessous.
                </p>
              </div>

              <span className="rounded-full bg-[#E8F1EB] px-4 py-2 text-xs font-semibold text-[#527D68]">
                {currentStatus}
              </span>

            </div>

          </div>
        )}

        {/* Barre de progression */}

        {showProgress && (
          <div className="mb-8">

            <div className="mb-3 flex justify-between text-sm text-slate-500">
              <span>
                Étape {step + 1} sur {steps.length}
              </span>

              <span>
                {Math.round(progress)} %
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-label="Progression du questionnaire"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#88B69A] to-[#6A95BC] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-5 hidden grid-cols-5 gap-2 md:grid">
              {steps.map((item, index) => (
                <div
                  key={item.title}
                  className={`rounded-xl px-3 py-3 text-center text-xs transition ${
                    index === step
                      ? "bg-[#E8F1EB] font-semibold text-[#527D68]"
                      : index < step
                        ? "text-[#719F8B]"
                        : "text-slate-400"
                  }`}
                >
                  <div className="mb-1 text-sm font-semibold">
                    {index < step ? "✓" : index + 1}
                  </div>

                  {item.title}
                </div>
              ))}
            </div>

          </div>
        )}

        {/* Formulaire */}

        <form
          onSubmit={handleSubmit}
          aria-busy={isSubmitting}
          className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/30 md:p-10"
        >

          {/* Titre de l'étape */}

          <div className="mb-8">

            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              {currentStep.title}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {currentStep.description}
            </p>

          </div>

          {/* Champs */}

          <fieldset
            disabled={isSubmitting}
            className="space-y-6"
          >

            {currentStep.fields.map((field) => (
              <div key={field.name}>

                {field.type === "checkbox" ? (

                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-100 bg-[#F8FAF9] p-4">

                    <input
                      type="checkbox"
                      checked={Boolean(formData[field.name])}
                      onChange={(event) =>
                        updateField(
                          field.name,
                          event.target.checked
                        )
                      }
                      className="mt-1 h-4 w-4 accent-[#719F8B]"
                    />

                    <span className="text-sm leading-relaxed text-slate-600">
                      {field.label}
                    </span>

                  </label>

                ) : (

                  <>

                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      {field.label}

                      {field.required && (
                        <span className="ml-1 text-[#719F8B]">
                          *
                        </span>
                      )}
                    </label>

                    {field.type === "textarea" ? (

                      <textarea
                        id={field.name}
                        name={field.name}
                        rows={4}
                        maxLength={10000}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={String(formData[field.name] ?? "")}
                        onChange={(event) =>
                          updateField(
                            field.name,
                            event.target.value
                          )
                        }
                        className={inputClass}
                      />

                    ) : (

                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type || "text"}
                        maxLength={10000}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={String(formData[field.name] ?? "")}
                        onChange={(event) =>
                          updateField(
                            field.name,
                            event.target.value
                          )
                        }
                        className={inputClass}
                      />

                    )}

                  </>

                )}

              </div>
            ))}

            {/* Photographie */}

            {step === 0 && (
              <div className="border-t border-slate-100 pt-6">

                <PhotoUpload
                  value={photo}
                  onChange={handlePhotoChange}
                  consent={photoConsent}
                  onConsentChange={(consent) => {
                    setPhotoConsent(consent);
                    setError("");
                  }}
                  existingPhotoUrl={existingPhotoUrl}
                  existingPhotoName={
                    hasExistingPhoto
                      ? "Photographie professionnelle actuelle"
                      : null
                  }
                  onRemoveExisting={handleRemoveExistingPhoto}
                  disabled={isSubmitting}
                />

              </div>
            )}

          </fieldset>

          {/* Information avant envoi */}

          {step === steps.length - 1 && (
            <div className="mt-8 rounded-2xl border border-[#DCE9E1] bg-[#F1F7F3] p-5">

              <p className="mb-2 text-sm font-semibold text-[#527D68]">
                Avant de transmettre votre contribution
              </p>

              <p className="text-sm leading-relaxed text-slate-600">
                Vos réponses seront transmises aux personnes
                chargées de la gestion du site internet.
                Aucune information ne sera publiée
                automatiquement. Une relecture préalable
                sera effectuée.
              </p>

            </div>
          )}

          {/* Boutons de navigation */}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">

            <button
              type="button"
              disabled={step === 0 || isSubmitting}
              onClick={() => goToStep(step - 1)}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              ← Précédent
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-3 rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white shadow-md transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {isSubmitting && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              )}

              {isSubmitting
                ? "Enregistrement en cours..."
                : step === steps.length - 1
                  ? isEditing
                    ? "Enregistrer mes modifications"
                    : "Envoyer ma contribution"
                  : "Étape suivante →"}

            </button>

          </div>

          {/* Erreurs */}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              <p className="mb-1 font-semibold">
                La contribution n'a pas pu être enregistrée.
              </p>

              <p>{error}</p>

              <p className="mt-2 text-xs">
                Vos réponses sont conservées tant que
                vous restez sur cette page.
              </p>

            </div>
          )}

        </form>

        {/* Mentions informatives */}

        <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
          Seuls les champs marqués d'un astérisque sont
          obligatoires. Ne transmettez aucune donnée
          concernant vos patients.
        </p>

      </div>
    </section>
  );
}
