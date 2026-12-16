
import Link from "next/link";

import ContributionStatusBadge, {
  type ContributionStatus,
} from "./ContributionStatusBadge";

export type ContributionCardData = {
  id: number;
  fullName: string;
  profession: string;
  specialty?: string | null;
  status?: ContributionStatus | null;
  createdAt: string;
  privatePhoto?: number | null;
  publicationConsent?: boolean | null;
  photoConsent?: boolean | null;
  dedicatedPage?: boolean | null;
};

type Props = {
  contribution: ContributionCardData;
};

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

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date non renseignée";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(date);
}

type IconName =
  | "calendar"
  | "photo"
  | "shield"
  | "page"
  | "arrow";

function CardIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),

    photo: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </>
    ),

    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),

    page: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h6" />
      </>
    ),

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {paths[name]}
    </svg>
  );
}

export default function ContributionCard({
  contribution,
}: Props) {
  const {
    id,
    fullName,
    profession,
    specialty,
    status,
    createdAt,
    privatePhoto,
    publicationConsent,
    photoConsent,
    dedicatedPage,
  } = contribution;

  const hasPhoto =
    typeof privatePhoto === "number" &&
    privatePhoto > 0;

  return (
    <article
      className="
        group flex h-full flex-col
        rounded-3xl border border-slate-200/80
        bg-white p-6 shadow-sm
        transition-all duration-300
        hover:-translate-y-1
        hover:border-[#88B69A]/50
        hover:shadow-lg
      "
    >
      {/* Identité du professionnel */}

      <div className="flex items-center gap-4">
        <div
          className="
            relative flex h-16 w-16 shrink-0
            items-center justify-center
            overflow-hidden rounded-full
            bg-[#E8F1EB]
            ring-4 ring-[#F4F8F5]
          "
        >
          {hasPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/contributions/photo/${privatePhoto}`}
              alt={`Photographie de ${fullName}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="
                h-full w-full object-cover
                transition-transform duration-500
                group-hover:scale-110
              "
            />
          ) : (
            <span className="text-xl font-semibold text-[#527D68]">
              {getInitials(fullName)}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="break-words text-lg font-semibold leading-snug tracking-tight text-slate-900">
            {fullName}
          </h3>

          <p className="mt-1 text-sm font-medium text-[#527D68]">
            {profession}
          </p>

          {specialty && (
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {specialty}
            </p>
          )}
        </div>
      </div>

      {/* Statut */}

      <div className="mt-5">
        <ContributionStatusBadge status={status} />
      </div>

      {/* Informations complémentaires */}

      <div className="mt-5 flex-1 space-y-3 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2.5 text-sm text-slate-500">
          <CardIcon name="calendar" />

          <span>
            Transmise le {formatDate(createdAt)}
          </span>
        </div>

        <div
          className={`
            flex items-center gap-2.5 text-xs
            ${
              hasPhoto
                ? "text-[#527D68]"
                : "text-slate-400"
            }
          `}
        >
          <CardIcon name="photo" />

          <span>
            {hasPhoto
              ? photoConsent
                ? "Photographie fournie et autorisée"
                : "Photographie fournie"
              : "Aucune photographie fournie"}
          </span>
        </div>

        <div
          className={`
            flex items-center gap-2.5 text-xs
            ${
              publicationConsent
                ? "text-[#527D68]"
                : "text-amber-700"
            }
          `}
        >
          <CardIcon name="shield" />

          <span>
            {publicationConsent
              ? "Autorisation de publication accordée"
              : "Autorisation de publication non accordée"}
          </span>
        </div>

        {dedicatedPage && (
          <div className="flex items-center gap-2.5 text-xs text-[#4779A5]">
            <CardIcon name="page" />

            <span>
              Souhaite une page professionnelle dédiée
            </span>
          </div>
        )}
      </div>

      {/* Bouton de consultation */}

      <Link
        href={`/contribution/resultats/${id}`}
        prefetch={false}
        className="
          mt-6 flex w-full items-center
          justify-center gap-2 rounded-xl
          bg-[#F0F6F2] px-4 py-3.5
          text-sm font-semibold text-[#527D68]
          transition-all duration-300
          hover:bg-[#719F8B] hover:text-white
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-[#719F8B]
        "
      >
        Consulter la contribution

        <span className="transition-transform duration-300 group-hover:translate-x-1">
          <CardIcon name="arrow" />
        </span>
      </Link>
    </article>
  );
}
