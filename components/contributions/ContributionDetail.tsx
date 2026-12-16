
import "server-only";

import Link from "next/link";

import type { getContributionById } from "@/lib/contributions";

import ContributionStatusBadge from "./ContributionStatusBadge";

type Contribution = NonNullable<
  Awaited<ReturnType<typeof getContributionById>>
>;

type Props = {
  contribution: Contribution;
};

type DetailField = {
  label: string;
  value?: string | null;
};

function formatDate(value?: string | null) {
  if (!value) return "Non renseignée";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Non renseignée";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(date);
}

function getInitials(name: string) {
  return name
    .trim()
    .replace(/^(Dr\.?|Pr\.?)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

// Champ individuel

function Field({ label, value }: DetailField) {
  const hasValue = Boolean(value?.trim());

  return (
    <div className="space-y-2">
      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </dt>

      <dd
        className={`
          whitespace-pre-wrap break-words
          text-sm leading-relaxed
          ${
            hasValue
              ? "text-slate-700"
              : "italic text-slate-400"
          }
        `}
      >
        {hasValue ? value : "Non renseigné"}
      </dd>
    </div>
  );
}

// Section réutilisable

function DetailSection({
  number,
  title,
  description,
  fields,
}: {
  number: string;
  title: string;
  description?: string;
  fields: DetailField[];
}) {
  const completed = fields.filter(
    (field) => Boolean(field.value?.trim())
  ).length;

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex items-start gap-4 border-b border-slate-100 p-6 md:p-8">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EB] text-sm font-semibold text-[#527D68]">
          {number}
        </div>

        <div className="flex-1">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {description}
            </p>
          )}
        </div>

        <span className="shrink-0 rounded-full bg-slate-50 px-3 py-1 text-xs tabular-nums text-slate-500">
          {completed}/{fields.length}
        </span>
      </div>

      <dl className="grid gap-x-10 gap-y-8 p-6 md:grid-cols-2 md:p-8">
        {fields.map((field) => (
          <Field
            key={field.label}
            label={field.label}
            value={field.value}
          />
        ))}
      </dl>
    </section>
  );
}

// Indicateur d'autorisation

function ConsentIndicator({
  label,
  granted,
}: {
  label: string;
  granted: boolean;
}) {
  return (
    <div
      className={`
        flex items-center gap-3 rounded-xl
        border p-4
        ${
          granted
            ? "border-[#DCE9E0] bg-[#F0F6F2] text-[#527D68]"
            : "border-amber-100 bg-amber-50 text-amber-800"
        }
      `}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80">
        {granted ? "✓" : "—"}
      </div>

      <div>
        <p className="text-sm font-medium">
          {label}
        </p>

        <p className="mt-1 text-xs">
          {granted
            ? "Autorisation accordée"
            : "Autorisation non accordée"}
        </p>
      </div>
    </div>
  );
}

// Composant principal

export default function ContributionDetail({
  contribution,
}: Props) {
  const c = contribution;

  const photoId =
    typeof c.privatePhoto === "number"
      ? c.privatePhoto
      : c.privatePhoto?.id ?? null;

  return (
    <div className="space-y-8">

      {/* Retour au tableau de bord */}

      <Link
        href="/contribution/resultats"
        prefetch={false}
        className="
          inline-flex items-center gap-2
          text-sm font-medium text-[#527D68]
          transition-colors hover:text-slate-900
        "
      >
        <span aria-hidden="true">←</span>
        Retour aux contributions
      </Link>

      {/* En-tête professionnel */}

      <header className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
        <div className="h-2 bg-gradient-to-r from-[#719F8B] via-[#A8CDB4] to-[#6A95BC]" />

        <div className="p-6 md:p-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">

            {/* Photographie privée */}

            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-[#E8F1EB] ring-4 ring-[#F4F8F5] md:h-36 md:w-36">
              {photoId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/contributions/photo/${photoId}`}
                  alt={`Photographie de ${c.fullName}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-4xl font-semibold text-[#527D68]">
                  {getInitials(c.fullName)}
                </span>
              )}
            </div>

            {/* Identité */}

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#719F8B]">
                Fiche professionnelle
              </p>

              <h1 className="mt-3 break-words text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
                {c.fullName}
              </h1>

              <p className="mt-2 text-lg font-medium text-[#527D68]">
                {c.profession}
              </p>

              {c.specialty && (
                <p className="mt-1 text-sm text-slate-500">
                  {c.specialty}
                </p>
              )}

              <div className="mt-4">
                <ContributionStatusBadge
                  status={c.status}
                  size="md"
                />
              </div>
            </div>
          </div>

          {/* Métadonnées */}

          <dl className="mt-8 grid gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
            <Field
              label="Date de transmission"
              value={formatDate(c.createdAt)}
            />

            <Field
              label="Dernière modification"
              value={formatDate(c.updatedAt)}
            />

            <Field
              label="Référence de contribution"
              value={`#${c.id}`}
            />
          </dl>
        </div>
      </header>

      {/* 01 — Identité */}

      <DetailSection
        number="01"
        title="Identité professionnelle"
        description="Informations générales et coordonnées internes."
        fields={[
          {
            label: "Nom complet",
            value: c.fullName,
          },
          {
            label: "Profession",
            value: c.profession,
          },
          {
            label: "Spécialité",
            value: c.specialty,
          },
          {
            label: "Adresse e-mail interne",
            value: c.contactEmail,
          },
        ]}
      />

      {/* 02 — Présentation */}

      <DetailSection
        number="02"
        title="Présentation professionnelle"
        description="Parcours, compétences et présentation destinée au site."
        fields={[
          {
            label: "Biographie",
            value: c.biography,
          },
          {
            label: "Domaines de compétence",
            value: c.expertise,
          },
          {
            label: "Diplômes et qualifications",
            value: c.qualifications,
          },
          {
            label: "Parcours professionnel",
            value: c.career,
          },
          {
            label: "Langues parlées",
            value: c.languages,
          },
        ]}
      />

      {/* 03 — Informations pratiques */}

      <DetailSection
        number="03"
        title="Informations pratiques"
        description="Modalités d'accès aux soins et organisation des consultations."
        fields={[
          {
            label: "Lieu de consultation",
            value: c.location,
          },
          {
            label: "Téléphone",
            value: c.phone,
          },
          {
            label: "Lien de prise de rendez-vous",
            value: c.appointmentUrl,
          },
          {
            label: "Horaires",
            value: c.openingHours,
          },
          {
            label: "Modalités de rendez-vous",
            value: c.appointmentInstructions,
          },
          {
            label: "Consignes aux patients",
            value: c.patientInstructions,
          },
          {
            label: "Tarification et conventionnement",
            value: c.billing,
          },
        ]}
      />

      {/* 04 — Vie de la MSP */}

      <DetailSection
        number="04"
        title="Implication dans la maison de santé"
        description="Coordination, projets collectifs, recherche et pédagogie."
        fields={[
          {
            label: "Protocoles pluriprofessionnels",
            value: c.protocols,
          },
          {
            label: "Projets de santé",
            value: c.projects,
          },
          {
            label: "Prévention",
            value: c.prevention,
          },
          {
            label: "Recherche clinique",
            value: c.research,
          },
          {
            label: "Enseignement et formation",
            value: c.teaching,
          },
        ]}
      />

      {/* 05 — Compléments */}

      <DetailSection
        number="05"
        title="Informations complémentaires"
        description="Souhaits et propositions concernant le site internet."
        fields={[
          {
            label: "Page professionnelle dédiée",
            value: c.dedicatedPage
              ? "Souhaitée"
              : "Non demandée",
          },
          {
            label: "Contenus complémentaires",
            value: c.additionalContent,
          },
          {
            label: "Ressources et documents",
            value: c.resources,
          },
          {
            label: "Suggestions",
            value: c.suggestions,
          },
        ]}
      />

      {/* 06 — Autorisations */}

      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm md:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EB] text-sm font-semibold text-[#527D68]">
            06
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Autorisations de publication
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Consentements exprimés lors de la transmission.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <ConsentIndicator
            label="Publication des informations"
            granted={Boolean(c.publicationConsent)}
          />

          <ConsentIndicator
            label="Publication de la photographie"
            granted={Boolean(c.photoConsent)}
          />
        </div>

        <p className="mt-5 text-xs leading-relaxed text-slate-500">
          Ces autorisations ne déclenchent aucune
          publication automatique. Les informations
          et photographies restent privées jusqu'à
          leur validation et leur intégration au site.
        </p>
      </section>

      {/* Confidentialité */}

      <div className="rounded-2xl border border-[#DCE9E0] bg-[#F0F6F2] p-5">
        <p className="text-sm font-semibold text-[#527D68]">
          Document interne — MSP Aéromed
        </p>

        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          Cette fiche contient des informations
          transmises à titre interne. Seules les
          informations autorisées et validées pourront
          être intégrées au site internet public.
        </p>
      </div>
    </div>
  );
}
